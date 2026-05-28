"use client";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { AddFeedDialog } from "@/components/add-feed-dialog";
import { VideoCard } from "@/components/video-card";
import { Rss, Loader2, RefreshCw } from "lucide-react";
import { useChannels, useFeed } from "@/lib/hooks";

export default function FeedPage() {
  const { data: channels = [], isLoading: isLoadingChannels } = useChannels();

  const {
    data,
    isLoading: isLoadingFeed,
    isError,
    refetch,
  } = useFeed(channels);

  const videos = data?.videos ?? [];
  const isLoading = isLoadingChannels || isLoadingFeed;

  return (
    <PageLayout>
      {/* Page header row */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Feed"
          description="Latest videos from channels you follow."
          className="mb-0"
        />
        <AddFeedDialog />
      </div>

      {/* Video count chip */}
      {!isLoading && !isError && videos.length > 0 && (
        <p className="mb-6 text-xs font-medium text-yt-spec-text-disabled">
          {videos.length} video{videos.length !== 1 ? "s" : ""}
        </p>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center gap-3 py-24">
          <Loader2 className="size-7 animate-spin text-yt-spec-text-disabled" />
          <p className="text-sm text-yt-spec-text-disabled">
            {isLoadingChannels
              ? "Loading your channels…"
              : "Fetching latest videos…"}
          </p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-yt-spec-error-indicator/20 bg-yt-spec-error-indicator/5 px-8 py-16 text-center">
          <p className="text-sm font-semibold text-yt-spec-error-indicator">
            Could not load your feed. Check your connection and try again.
          </p>
          <button
            onClick={() => refetch()}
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
