"use client";

import { Bookmark, Loader2 } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { AddSavedVideoDialog } from "@/components/add-saved-video-dialog";
import { SavedVideoCard } from "@/components/saved-video-card";
import { useSavedVideos, useUnsaveVideo } from "@/lib/hooks";

export default function SavedVideosPage() {
  const { data: videos = [], isLoading } = useSavedVideos();
  const { mutate: unsave } = useUnsaveVideo();

  return (
    <PageLayout>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Saved"
          description="Videos you bookmarked to watch later."
          className="mb-0"
        />
        <AddSavedVideoDialog />
      </div>

      {/* Video count chip */}
      {!isLoading && videos.length > 0 && (
        <p className="mb-6 text-xs font-medium text-yt-spec-text-disabled">
          {videos.length} saved video{videos.length !== 1 ? "s" : ""}
        </p>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center gap-3 py-24">
          <Loader2 className="size-7 animate-spin text-yt-spec-text-disabled" />
          <p className="text-sm text-yt-spec-text-disabled">
            Loading saved videos…
          </p>
        </div>
      ) : videos.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved videos yet"
          description='Save videos from your feed or click "Add Video" to save by URL.'
        />
      ) : (
        <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((video, i) => (
            <div
              key={video.id}
              style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
              className="animate-[fade-in-up_0.4s_cubic-bezier(0.16,1,0.3,1)_both]"
            >
              <SavedVideoCard video={video} onRemove={(id) => unsave(id)} />
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
}
