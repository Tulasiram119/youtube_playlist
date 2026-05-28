import { NextResponse } from "next/server";

const YT_API_KEY = process.env.YOUTUBE_API_KEY;
const YT_API = "https://www.googleapis.com/youtube/v3";

// ─── URL parser ───────────────────────────────────────────────────────────────

type ChannelRef =
  | { type: "id"; value: string }
  | { type: "handle"; value: string }   // @mkbhd
  | { type: "username"; value: string }; // legacy /user/ URLs

function parseChannelUrl(rawUrl: string): ChannelRef | null {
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

  const path = parsed.pathname;

  // https://www.youtube.com/@handle
  if (path.startsWith("/@")) {
    return { type: "handle", value: path.slice(1) }; // keep leading @
  }

  // https://www.youtube.com/channel/UCxxxxxxx
  const channelMatch = path.match(/^\/channel\/(UC[^/?]+)/);
  if (channelMatch) return { type: "id", value: channelMatch[1] };

  // https://www.youtube.com/user/username  (legacy)
  const userMatch = path.match(/^\/user\/([^/?]+)/);
  if (userMatch) return { type: "username", value: userMatch[1] };

  // https://www.youtube.com/c/customname  (treat as handle)
  const cMatch = path.match(/^\/c\/([^/?]+)/);
  if (cMatch) return { type: "handle", value: "@" + cMatch[1] };

  return null;
}

// ─── YouTube API helper ───────────────────────────────────────────────────────

interface YTChannel {
  id: string;
  snippet: {
    title: string;
    thumbnails?: {
      default?: { url: string };
      medium?: { url: string };
      high?: { url: string };
    };
  };
  contentDetails: {
    relatedPlaylists: { uploads: string };
  };
}

async function fetchChannel(ref: ChannelRef): Promise<YTChannel | null> {
  const params = new URLSearchParams({
    part: "snippet,contentDetails",
    key: YT_API_KEY!,
    maxResults: "1",
  });

  if (ref.type === "id") params.set("id", ref.value);
  else if (ref.type === "handle") params.set("forHandle", ref.value);
  else if (ref.type === "username") params.set("forUsername", ref.value);

  const res = await fetch(`${YT_API}/channels?${params}`);
  if (!res.ok) return null;
  const data = await res.json();
  return (data.items?.[0] as YTChannel) ?? null;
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
    const { url } = await request.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const ref = parseChannelUrl(url);
    if (!ref) {
      return NextResponse.json(
        {
          error:
            "Not a valid YouTube channel URL. Try formats like https://youtube.com/@mkbhd or https://youtube.com/channel/UC…",
        },
        { status: 400 },
      );
    }

    const channel = await fetchChannel(ref);
    if (!channel) {
      return NextResponse.json(
        { error: "Channel not found. Make sure the URL is correct and the channel is public." },
        { status: 404 },
      );
    }

    const avatarUrl =
      channel.snippet.thumbnails?.medium?.url ??
      channel.snippet.thumbnails?.default?.url;

    return NextResponse.json({
      id: channel.id,
      name: channel.snippet.title,
      uploadsPlaylistId: channel.contentDetails.relatedPlaylists.uploads,
      avatarUrl: avatarUrl ?? null,
      url,
    });
  } catch (err) {
    console.error("[channel] Error:", err);
    return NextResponse.json(
      { error: "Internal server error. Check if the URL is correct." },
      { status: 500 },
    );
  }
}
