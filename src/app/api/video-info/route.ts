import { NextResponse } from "next/server";

const YT_API_KEY = process.env.YOUTUBE_API_KEY;
const YT_API = "https://www.googleapis.com/youtube/v3";

/** Extract YouTube video ID from any standard URL format. */
function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());

    // https://www.youtube.com/watch?v=VIDEO_ID
    if (parsed.hostname.includes("youtube.com") && parsed.pathname === "/watch") {
      return parsed.searchParams.get("v");
    }
    // https://youtu.be/VIDEO_ID
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1).split("?")[0];
    }
    // https://www.youtube.com/shorts/VIDEO_ID
    const shortsMatch = parsed.pathname.match(/^\/shorts\/([^/?]+)/);
    if (shortsMatch) return shortsMatch[1];

    // https://www.youtube.com/embed/VIDEO_ID
    const embedMatch = parsed.pathname.match(/^\/embed\/([^/?]+)/);
    if (embedMatch) return embedMatch[1];
  } catch {
    /* invalid URL */
  }
  return null;
}

export async function POST(request: Request) {
  if (!YT_API_KEY) {
    return NextResponse.json(
      { error: "YouTube API key is not configured. Set YOUTUBE_API_KEY in your .env.local file." },
      { status: 500 },
    );
  }

  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const videoId = extractVideoId(url);
    if (!videoId) {
      return NextResponse.json(
        { error: "Could not extract a video ID from that URL." },
        { status: 400 },
      );
    }

    const params = new URLSearchParams({
      part: "snippet,statistics,contentDetails",
      id: videoId,
      key: YT_API_KEY,
    });

    const res = await fetch(`${YT_API}/videos?${params}`);
    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch video info from YouTube." },
        { status: 502 },
      );
    }

    const data = await res.json();
    const item = data.items?.[0];

    if (!item) {
      return NextResponse.json(
        { error: "Video not found. It may be private, deleted, or unavailable." },
        { status: 404 },
      );
    }

    const thumbnails = item.snippet.thumbnails ?? {};
    const thumbnailUrl =
      thumbnails.maxres?.url ??
      thumbnails.standard?.url ??
      thumbnails.high?.url ??
      thumbnails.medium?.url ??
      thumbnails.default?.url ??
      `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

    return NextResponse.json({
      id: videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      title: item.snippet.title as string,
      channelId: item.snippet.channelId as string,
      channelName: item.snippet.channelTitle as string,
      thumbnailUrl,
      publishedAt: item.snippet.publishedAt as string,
      description: (item.snippet.description as string)?.slice(0, 500) ?? null,
      viewCount: item.statistics?.viewCount ?? null,
      likeCount: item.statistics?.likeCount ?? null,
      duration: item.contentDetails?.duration ?? null, // ISO-8601 e.g. PT4M13S
    });
  } catch (err) {
    console.error("[video-info] Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch video info" },
      { status: 500 },
    );
  }
}
