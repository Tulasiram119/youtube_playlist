"use client";

import { useState, useEffect, useCallback } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { AddFeedDialog } from "@/components/add-feed-dialog";
import { VideoCard } from "@/components/video-card";
import { Rss, Loader2, RefreshCw } from "lucide-react";
import { storage } from "@/lib/storage";
import { Channel } from "@/lib/storage/types";
import { FeedVideo } from "@/app/api/feed/route";

type FeedState = "loading-channels" | "loading-feed" | "ready" | "error";

export default function FeedPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [videos, setVideos] = useState<FeedVideo[]>([]);
  const [state, setState] = useState<FeedState>("loading-channels");
  const [error, setError] = useState("");

  const loadFeed = useCallback(async (channelList: Channel[]) => {
    if (channelList.length === 0) { setState("ready"); return; }
    setState("loading-feed");
    setError("");
    try {
      const res = await fetch("/api/feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channels: channelList.map((c) => ({ id: c.id, rssUrl: c.rssUrl, name: c.name })),
        }),
      });
      if (!res.ok) throw new Error("Failed to load feed");
      const data = await res.json();
      setVideos(data.videos ?? []);
      setState("ready");
    } catch {
      setError("Could not load your feed. Check your connection and try again.");
      setState("error");
    }
  }, []);

  useEffect(() => {
    storage.getChannels().then((data) => {
      setChannels(data);
      loadFeed(data);
    });
  }, [loadFeed]);

  const handleAdded = (channel: Channel) => {
    const updated = [...channels, channel];
    setChannels(updated);
    loadFeed(updated);
  };

  const isLoading = state === "loading-channels" || state === "loading-feed";

  return (
    <PageLayout>
      {/* Page header row */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Feed"
          description="Latest videos from channels you follow."
          className="mb-0"
        />
        <AddFeedDialog onAdded={handleAdded} />
      </div>

      {/* Video count chip */}
      {state === "ready" && videos.length > 0 && (
        <p className="mb-6 text-xs font-medium text-yt-spec-text-disabled">
          {videos.length} video{videos.length !== 1 ? "s" : ""}
        </p>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center gap-3 py-24">
          <Loader2 className="size-7 animate-spin text-yt-spec-text-disabled" />
          <p className="text-sm text-yt-spec-text-disabled">
            {state === "loading-channels" ? "Loading your channels…" : "Fetching latest videos…"}
          </p>
        </div>
      ) : state === "error" ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-yt-spec-error-indicator/20 bg-yt-spec-error-indicator/5 px-8 py-16 text-center">
          <p className="text-sm font-semibold text-yt-spec-error-indicator">{error}</p>
          <button
            onClick={() => loadFeed(channels)}
            className="flex items-center gap-2 rounded-full border border-yt-spec-outline px-5 py-2 text-sm font-medium text-yt-spec-text-primary transition-colors hover:bg-yt-spec-button-chip-background-hover"
          >
            <RefreshCw className="size-3.5" />
            Retry
          </button>
        </div>
      ) : channels.length === 0 ? (
        <EmptyState
          icon={Rss}
          title="Nothing in your feed yet"
          description="Add a YouTube channel to start seeing their latest uploads here."
        />
      ) : videos.length === 0 ? (
        <EmptyState
          icon={Rss}
          title="No recent videos"
          description="Your subscribed channels haven't posted anything recently."
        />
      ) : (
        <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((video, i) => (
            <div
              key={video.id}
              style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
              className="animate-[fade-in-up_0.4s_cubic-bezier(0.16,1,0.3,1)_both]"
            >
              <VideoCard video={video} />
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
}
