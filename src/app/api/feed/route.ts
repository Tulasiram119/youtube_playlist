import { NextResponse } from "next/server";

export interface FeedVideo {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string;
  channelId: string;
  channelName: string;
}

function parseRssXml(xml: string, channelId: string, channelName: string): FeedVideo[] {
  const videos: FeedVideo[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;

  while ((match = entryRegex.exec(xml)) !== null) {
    const entry = match[1];

    const videoIdMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
    const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);
    const linkMatch = entry.match(/<link rel="alternate" href="([^"]+)"/);
    const thumbnailMatch = entry.match(/<media:thumbnail url="([^"]+)"/);

    if (videoIdMatch && titleMatch && publishedMatch) {
      const videoId = videoIdMatch[1];
      videos.push({
        id: videoId,
        title: titleMatch[1],
        url: linkMatch?.[1] ?? `https://www.youtube.com/watch?v=${videoId}`,
        thumbnailUrl:
          thumbnailMatch?.[1] ??
          `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        publishedAt: publishedMatch[1],
        channelId,
        channelName,
      });
    }
  }

  return videos;
}

export async function POST(request: Request) {
  try {
    const { channels } = await request.json();

    if (!Array.isArray(channels) || channels.length === 0) {
      return NextResponse.json({ videos: [] });
    }

    const results = await Promise.allSettled(
      channels.map(async (ch: { id: string; rssUrl: string; name: string }) => {
        const res = await fetch(ch.rssUrl, {
          next: { revalidate: 900 }, // 15 min cache
          headers: { "User-Agent": "Mozilla/5.0" },
        });
        if (!res.ok) return [];
        const xml = await res.text();
        return parseRssXml(xml, ch.id, ch.name);
      })
    );

    const allVideos: FeedVideo[] = results.flatMap((r) =>
      r.status === "fulfilled" ? r.value : []
    );

    // Sort newest first
    allVideos.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    return NextResponse.json({ videos: allVideos });
  } catch (error) {
    console.error("Feed fetch error:", error);
    return NextResponse.json({ error: "Failed to load feed" }, { status: 500 });
  }
}
