import { NextResponse } from "next/server";

const YT_API_KEY = process.env.YOUTUBE_API_KEY;
const YT_API = "https://www.googleapis.com/youtube/v3";

/** How many channels to process concurrently in each wave. */
const CHANNEL_CONCURRENCY = 6;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FeedVideo {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string;
  channelId: string;
  channelName: string;
  viewCount: string | null;
  likeCount: string | null;
  description: string | null;
  /** ISO-8601 duration, e.g. "PT4M13S" */
  duration: string | null;
}

/**
 * Shape of each NDJSON line sent over the stream.
 *
 * - `type: "chunk"` → a batch of videos for one or more channels
 * - `type: "done"`  → signals the stream is complete
 * - `type: "error"` → a non-fatal error for a specific channel
 */
export type FeedStreamEvent =
  | { type: "chunk"; videos: FeedVideo[] }
  | { type: "done"; total: number }
  | { type: "error"; message: string };

// ─── YouTube API response shapes ──────────────────────────────────────────────

interface YTThumbnails {
  maxres?: { url: string };
  standard?: { url: string };
  high?: { url: string };
  medium?: { url: string };
  default?: { url: string };
}

interface YTSearchItem {
  id: { videoId: string };
  snippet: {
    title: string;
    publishedAt: string;
    channelTitle: string;
    thumbnails: YTThumbnails;
  };
}

interface YTVideo {
  id: string;
  statistics?: {
    viewCount?: string;
    likeCount?: string;
  };
  contentDetails?: {
    duration?: string; // ISO-8601
  };
  snippet?: {
    description?: string;
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function bestThumbnail(t: YTThumbnails, videoId: string): string {
  return (
    t.maxres?.url ??
    t.standard?.url ??
    t.high?.url ??
    t.medium?.url ??
    t.default?.url ??
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
  );
}

/** Fetch recent videos directly using the search API (costs 100 quota units). */
async function fetchRecentSearchItems(
  channelId: string,
): Promise<YTSearchItem[]> {
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const params = new URLSearchParams({
    part: "snippet",
    channelId,
    order: "date",
    type: "video",
    publishedAfter: twoWeeksAgo.toISOString(),
    maxResults: "50",
    key: YT_API_KEY!,
  });
  const res = await fetch(`${YT_API}/search?${params}`, {
    next: { revalidate: 900 }, // 15-min server cache
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.items as YTSearchItem[]) ?? [];
}

/**
 * Batch-fetch statistics + contentDetails + description for a list of video IDs.
 * YouTube allows up to 50 IDs per request.
 */
async function fetchVideoDetails(videoIds: string[]): Promise<Map<string, YTVideo>> {
  const map = new Map<string, YTVideo>();
  if (videoIds.length === 0) return map;

  // Split into batches of 50
  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    const params = new URLSearchParams({
      part: "statistics,contentDetails,snippet",
      id: batch.join(","),
      key: YT_API_KEY!,
      fields: "items(id,statistics,contentDetails/duration,snippet/description)",
    });

    const res = await fetch(`${YT_API}/videos?${params}`, {
      next: { revalidate: 900 },
    });
    if (!res.ok) continue;

    const data = await res.json();
    for (const item of (data.items as YTVideo[]) ?? []) {
      map.set(item.id, item);
    }
  }

  return map;
}

/**
 * Fetch and assemble FeedVideo[] for a single channel.
 */
async function fetchChannelVideos(
  ch: { id: string; name: string; uploadsPlaylistId?: string },
): Promise<FeedVideo[]> {
  // Use the search API to strictly get videos from the last two weeks
  const recentItems = await fetchRecentSearchItems(ch.id);
  if (recentItems.length === 0) return [];

  const videoIds = recentItems.map((item) => item.id.videoId);
  const detailsMap = await fetchVideoDetails(videoIds);

  return recentItems.map((item) => {
    const videoId = item.id.videoId;
    const details = detailsMap.get(videoId);
    const rawDesc = details?.snippet?.description ?? null;

    return {
      id: videoId,
      title: item.snippet.title,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      thumbnailUrl: bestThumbnail(item.snippet.thumbnails, videoId),
      publishedAt: item.snippet.publishedAt,
      channelId: ch.id,
      channelName: ch.name,
      viewCount: details?.statistics?.viewCount ?? null,
      likeCount: details?.statistics?.likeCount ?? null,
      duration: details?.contentDetails?.duration ?? null,
      description: rawDesc ? rawDesc.slice(0, 500) || null : null,
    };
  });
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  if (!YT_API_KEY) {
    return NextResponse.json(
      { error: "YouTube API key is not configured. Set YOUTUBE_API_KEY in your .env.local file." },
      { status: 500 },
    );
  }

  try {
    const { channels } = await request.json();

    if (!Array.isArray(channels) || channels.length === 0) {
      return NextResponse.json({ videos: [] });
    }

    // Use a ReadableStream to push NDJSON chunks as channels resolve
    const encoder = new TextEncoder();
    let totalVideos = 0;

    const stream = new ReadableStream({
      async start(controller) {
        // Process channels in parallel batches to avoid overwhelming YT API
        for (let i = 0; i < channels.length; i += CHANNEL_CONCURRENCY) {
          const batch = channels.slice(i, i + CHANNEL_CONCURRENCY);

          const results = await Promise.allSettled(
            batch.map(
              (ch: { id: string; name: string; uploadsPlaylistId?: string }) =>
                fetchChannelVideos(ch),
            ),
          );

          // Collect all videos from this batch
          const batchVideos: FeedVideo[] = [];
          for (const result of results) {
            if (result.status === "fulfilled" && result.value.length > 0) {
              batchVideos.push(...result.value);
            }
          }

          if (batchVideos.length > 0) {
            // Sort this batch newest-first before sending
            batchVideos.sort(
              (a, b) =>
                new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
            );
            totalVideos += batchVideos.length;

            const event: FeedStreamEvent = { type: "chunk", videos: batchVideos };
            controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
          }
        }

        // Signal completion
        const doneEvent: FeedStreamEvent = { type: "done", total: totalVideos };
        controller.enqueue(encoder.encode(JSON.stringify(doneEvent) + "\n"));
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    console.error("[feed] Unhandled error:", err);
    return NextResponse.json(
      { error: "Failed to load feed" },
      { status: 500 },
    );
  }
}
