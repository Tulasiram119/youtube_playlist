import { NextResponse } from "next/server";

// Extracts YouTube video ID from any standard YouTube URL format
function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    // https://www.youtube.com/watch?v=VIDEO_ID
    if (
      parsed.hostname.includes("youtube.com") &&
      parsed.pathname === "/watch"
    ) {
      return parsed.searchParams.get("v");
    }
    // https://youtu.be/VIDEO_ID
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1);
    }
    // https://www.youtube.com/shorts/VIDEO_ID
    const shortsMatch = parsed.pathname.match(/^\/shorts\/([^/?]+)/);
    if (shortsMatch) return shortsMatch[1];
  } catch {
    /* invalid URL */
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const videoId = extractVideoId(url.trim());
    if (!videoId) {
      return NextResponse.json(
        { error: "Could not extract a video ID from that URL." },
        { status: 400 }
      );
    }

    // Fetch the oEmbed data (title + channel) – no API key needed
    const oembedRes = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    );

    if (!oembedRes.ok) {
      return NextResponse.json(
        { error: "Could not fetch video info. The video may be private or unavailable." },
        { status: 400 }
      );
    }

    const oembed = await oembedRes.json();

    return NextResponse.json({
      id: videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      title: oembed.title as string,
      channelName: (oembed.author_name as string) ?? "Unknown Channel",
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      publishedAt: new Date().toISOString(), // oEmbed doesn't return publish date
    });
  } catch (error) {
    console.error("video-info error:", error);
    return NextResponse.json({ error: "Failed to fetch video info" }, { status: 500 });
  }
}
