"use client";

import { Bookmark } from "lucide-react";
import { FeedVideo } from "@/app/api/feed/route";
import { useIsVideoSaved, useSaveVideo, useUnsaveVideo } from "@/lib/hooks";

interface SaveButtonProps {
  video: FeedVideo;
  className?: string;
}

export function SaveButton({ video, className = "" }: SaveButtonProps) {
  const { data: isSaved = false } = useIsVideoSaved(video.id);
  const { mutate: save, isPending: isSaving } = useSaveVideo();
  const { mutate: unsave, isPending: isUnsaving } = useUnsaveVideo();

  const isPending = isSaving || isUnsaving;

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSaved) {
      unsave(video.id);
    } else {
      save(video);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={isPending}
      title={isSaved ? "Remove from saved" : "Save for later"}
      aria-label={isSaved ? "Remove from saved" : "Save for later"}
      className={`flex size-8 items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action disabled:opacity-50 ${
        isSaved
          ? "bg-yt-spec-call-to-action text-yt-spec-static-white hover:bg-yt-spec-call-to-action/80"
          : "bg-yt-spec-surface-card text-yt-spec-text-secondary hover:bg-yt-spec-button-chip-background-hover hover:text-yt-spec-text-primary"
      } ${className}`}
    >
      <Bookmark
        className={`size-4 transition-transform ${isSaved ? "fill-current scale-110" : ""}`}
      />
    </button>
  );
}
