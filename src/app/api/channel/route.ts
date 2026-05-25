import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { url } = await request.json();
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Basic URL validation
    const parsedUrl = new URL(url);
    if (!parsedUrl.hostname.includes("youtube.com") && !parsedUrl.hostname.includes("youtu.be")) {
      return NextResponse.json({ error: "Not a valid YouTube URL. Example: https://youtube.com/@mkbhd" }, { status: 400 });
    }

    // Fetch the channel page to extract RSS feed. 
    // Doing this server-side prevents CORS issues.
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 3600 }
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to fetch channel page" }, { status: 500 });
    }

    const html = await response.text();
    
    // Extract RSS URL
    const rssMatch = html.match(/<link rel="alternate" type="application\/rss\+xml" title="RSS" href="([^"]+)">/);
    if (!rssMatch) {
      return NextResponse.json({ error: "Could not find RSS feed for this channel. Make sure it's a valid channel link." }, { status: 404 });
    }
    const rssUrl = rssMatch[1];
    
    // Extract Channel Name
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    const name = titleMatch ? titleMatch[1].replace(" - YouTube", "") : "Unknown Channel";
    
    // Extract Channel ID from RSS url (format: ...?channel_id=ID)
    const urlObj = new URL(rssUrl);
    const channelId = urlObj.searchParams.get("channel_id");
    
    if (!channelId) {
      return NextResponse.json({ error: "Could not extract channel ID from feed URL" }, { status: 404 });
    }
    
    return NextResponse.json({
      id: channelId,
      rssUrl: rssUrl,
      name: name,
      url: url,
    });
  } catch (error) {
    console.error("Error parsing YouTube channel:", error);
    return NextResponse.json({ error: "Internal server error. Check if the URL is correct." }, { status: 500 });
  }
}
