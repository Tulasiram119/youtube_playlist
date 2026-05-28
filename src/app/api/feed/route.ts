import { NextResponse } from "next/server";

const YT_API_KEY = process.env.YOUTUBE_API_KEY;
const YT_API = "https://www.googleapis.com/youtube/v3";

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

// ─── YouTube API response shapes ──────────────────────────────────────────────

interface YTThumbnails {
  maxres?: { url: string };
  standard?: { url: string };
  high?: { url: string };
  medium?: { url: string };
  default?: { url: string };
}

interface YTPlaylistItem {
  snippet: {
    title: string;
    publishedAt: string;
    channelTitle: string;
    thumbnails: YTThumbnails;
    resourceId: { videoId: string };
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

/** Fetch up to maxResults playlist items (video IDs + basic snippet). */
async function fetchPlaylistItems(
  playlistId: string,
  maxResults = 50,
): Promise<YTPlaylistItem[]> {
  const params = new URLSearchParams({
    part: "snippet",
    playlistId,
    maxResults: String(Math.min(maxResults, 50)),
    key: YT_API_KEY!,
  });
  const res = await fetch(`${YT_API}/playlistItems?${params}`, {
    next: { revalidate: 900 }, // 15-min server cache
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.items as YTPlaylistItem[]) ?? [];
}

/**
 * Batch-fetch statistics + contentDetails + description for a list of video IDs.
 * YouTube allows up to 50 IDs per request.
 */
async function fetchVideoDetails(videoIds: string[]): Promise<Map<string, YTVideo>> {
  const map = new Map<string, YTVideo>();
  if (videoIds.length === 0) return map;

  const params = new URLSearchParams({
    part: "statistics,contentDetails,snippet",
    id: videoIds.join(","),
    key: YT_API_KEY!,
    fields: "items(id,statistics,contentDetails/duration,snippet/description)",
  });

  const res = await fetch(`${YT_API}/videos?${params}`, {
    next: { revalidate: 900 },
  });
  if (!res.ok) return map;

  const data = await res.json();
  for (const item of (data.items as YTVideo[]) ?? []) {
    map.set(item.id, item);
  }
  return map;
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

    // Step 1 – fetch playlist items for all channels in parallel
    const channelResults = await Promise.allSettled(
      channels.map(
        async (ch: {
          id: string;
          name: string;
          uploadsPlaylistId?: string;
        }) => {
          // Uploads playlist: use stored ID or derive it (UU prefix is universal)
          const playlistId = ch.uploadsPlaylistId ?? `UU${ch.id.slice(2)}`;
          const items = await fetchPlaylistItems(playlistId);
          return { ch, items };
        },
      ),
    );

    // Collect all video IDs across every channel (deduplicated)
    const allVideoIds: string[] = [];
    const itemsByVideoId = new Map<
      string,
      { item: YTPlaylistItem; ch: { id: string; name: string } }
    >();

    for (const result of channelResults) {
      if (result.status !== "fulfilled") continue;
      const { ch, items } = result.value;
      for (const item of items) {
        const videoId = item.snippet.resourceId.videoId;
        if (!itemsByVideoId.has(videoId)) {
          allVideoIds.push(videoId);
          itemsByVideoId.set(videoId, { item, ch });
        }
      }
    }

    // Step 2 – batch-fetch statistics & duration (max 50 per request)
    const detailsMap = await fetchVideoDetails(allVideoIds.slice(0, 50));
    // If there are more than 50 videos (multiple channels), fetch remaining
    if (allVideoIds.length > 50) {
      const extra = await fetchVideoDetails(allVideoIds.slice(50));
      extra.forEach((v, k) => detailsMap.set(k, v));
    }

    // Step 3 – assemble FeedVideo[]
    const allVideos: FeedVideo[] = [];

    for (const videoId of allVideoIds) {
      const entry = itemsByVideoId.get(videoId)!;
      const { item, ch } = entry;
      const details = detailsMap.get(videoId);

      const rawDesc = details?.snippet?.description ?? null;

      allVideos.push({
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
      });
    }

    // Sort newest-first
    allVideos.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

    return NextResponse.json({ videos: allVideos });
  } catch (err) {
    console.error("[feed] Unhandled error:", err);
    return NextResponse.json(
      { error: "Failed to load feed" },
      { status: 500 },
    );
  }
}
