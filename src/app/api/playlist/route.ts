import { NextResponse } from "next/server";

const YT_API_KEY = process.env.YOUTUBE_API_KEY;
const YT_API = "https://www.googleapis.com/youtube/v3";

interface YTPlaylistItem {
  snippet: {
    title: string;
    publishedAt: string;
    position: number;
    videoOwnerChannelTitle?: string;
    thumbnails?: {
      default?: { url: string };
      medium?: { url: string };
    };
  };
  contentDetails: {
    videoId: string;
  };
}

interface YTApiError {
  error?: { message?: string };
}

function parsePlaylistUrl(rawUrl: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (
    !parsed.hostname.includes("youtube.com") &&
    !parsed.hostname.includes("youtu.be")
  ) {
    return null;
  }

  const listParam = parsed.searchParams.get("list");
  if (listParam) return listParam;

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

    const playlistId = parsePlaylistUrl(url);
    if (!playlistId) {
      return NextResponse.json(
        { error: "Not a valid YouTube playlist URL. Make sure it contains '?list=...'." },
        { status: 400 },
      );
    }

    // Fetch Playlist Metadata
    const metaParams = new URLSearchParams({
      part: "snippet",
      id: playlistId,
      key: YT_API_KEY,
    });
    const metaRes = await fetch(`${YT_API}/playlists?${metaParams}`);
    const metaData: YTApiError & { items?: { id: string; snippet: { title: string; channelTitle: string; thumbnails?: { default?: { url: string }; medium?: { url: string } } } }[] } = await metaRes.json();

    if (!metaRes.ok) {
      const ytError = metaData?.error?.message ?? "Failed to fetch playlist from YouTube.";
      console.error("[playlist] YouTube API error (playlists):", metaData);
      return NextResponse.json({ error: ytError }, { status: metaRes.status });
    }

    const playlist = metaData.items?.[0];
    if (!playlist) {
      return NextResponse.json(
        { error: "Playlist not found or is private." },
        { status: 404 },
      );
    }

    // Fetch Playlist Items (Videos)
    const itemsParams = new URLSearchParams({
      part: "snippet,contentDetails",
      playlistId: playlistId,
      maxResults: "50",
      key: YT_API_KEY,
    });
    const itemsRes = await fetch(`${YT_API}/playlistItems?${itemsParams}`);
    const itemsData: YTApiError & { items?: YTPlaylistItem[] } = await itemsRes.json();

    if (!itemsRes.ok) {
      const ytError = itemsData?.error?.message ?? "Failed to fetch playlist videos from YouTube.";
      console.error("[playlist] YouTube API error (playlistItems):", itemsData);
      return NextResponse.json({ error: ytError }, { status: itemsRes.status });
    }

    const videos =
      itemsData.items
        ?.filter(
          (item: YTPlaylistItem) =>
            item.snippet.title !== "Private video" &&
            item.snippet.title !== "Deleted video",
        )
        .map((item: YTPlaylistItem) => ({
          id: item.contentDetails.videoId,
          title: item.snippet.title,
          channelName:
            item.snippet.videoOwnerChannelTitle ||
            playlist.snippet.channelTitle,
          thumbnailUrl:
            item.snippet.thumbnails?.medium?.url ||
            item.snippet.thumbnails?.default?.url,
          publishedAt: item.snippet.publishedAt,
          position: item.snippet.position,
        })) ?? [];

    return NextResponse.json({
      id: playlist.id,
      title: playlist.snippet.title,
      channelName: playlist.snippet.channelTitle,
      thumbnailUrl:
        playlist.snippet.thumbnails?.medium?.url ||
        playlist.snippet.thumbnails?.default?.url,
      url: `https://www.youtube.com/playlist?list=${playlist.id}`,
      videos,
    });
  } catch (err) {
    console.error("[playlist] Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error while fetching playlist." },
      { status: 500 },
    );
  }
}
