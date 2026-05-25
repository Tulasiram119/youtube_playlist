"use client";

import { useState, useEffect, useCallback } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { AddFeedDialog } from "@/components/add-feed-dialog";
import { VideoCard } from "@/components/video-card";
import { Rss, Loader2 } from "lucide-react";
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
    if (channelList.length === 0) {
      setState("ready");
      return;
    }

    setState("loading-feed");
    setError("");

    try {
      const res = await fetch("/api/feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channels: channelList.map((c) => ({
            id: c.id,
            rssUrl: c.rssUrl,
            name: c.name,
          })),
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
      <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <PageHeader
          title="Feed"
          description="Videos from channels you follow, in one place."
          className="mb-0"
        />
        <AddFeedDialog onAdded={handleAdded} />
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center gap-4 py-24">
          <Loader2 className="size-8 animate-spin text-yt-spec-text-secondary" />
          <p className="text-sm text-yt-spec-text-secondary">
            {state === "loading-channels" ? "Loading your channels…" : "Fetching latest videos…"}
          </p>
        </div>
      ) : state === "error" ? (
        <div className="rounded-2xl border border-yt-spec-error-indicator/30 bg-yt-spec-surface-card p-8 text-center">
          <p className="font-semibold text-yt-spec-error-indicator">{error}</p>
          <button
            onClick={() => loadFeed(channels)}
            className="mt-4 rounded-full bg-yt-spec-call-to-action px-5 py-2 text-sm font-semibold text-yt-spec-static-white transition-opacity hover:opacity-90"
          >
            Retry
          </button>
        </div>
      ) : channels.length === 0 ? (
        <EmptyState
          icon={Rss}
          title="Nothing in your feed yet"
          description="Subscribe to channels to see new uploads here."
        />
      ) : videos.length === 0 ? (
        <EmptyState
          icon={Rss}
          title="No videos found"
          description="Your subscribed channels haven't posted anything recently."
        />
      ) : (
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </PageLayout>
  );
}
