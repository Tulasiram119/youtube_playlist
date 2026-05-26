"use client";

import { useState, useEffect, useCallback } from "react";
import { Bookmark } from "lucide-react";
import { storage } from "@/lib/storage";
import { FeedVideo } from "@/app/api/feed/route";
import { SavedVideo } from "@/lib/storage/types";

interface SaveButtonProps {
  video: FeedVideo;
  className?: string;
}

export function SaveButton({ video, className = "" }: SaveButtonProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    storage.isVideoSaved(video.id).then(setIsSaved);
  }, [video.id]);

  const toggle = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault(); // don't navigate the parent <a>
      e.stopPropagation();
      setIsPending(true);
      try {
        if (isSaved) {
          await storage.unsaveVideo(video.id);
          setIsSaved(false);
        } else {
          const saved: SavedVideo = {
            id: video.id,
            url: video.url,
            title: video.title,
            thumbnailUrl: video.thumbnailUrl,
            channelName: video.channelName,
            publishedAt: video.publishedAt,
            savedAt: Date.now(),
          };
          await storage.saveVideo(saved);
          setIsSaved(true);
        }
      } finally {
        setIsPending(false);
      }
    },
    [isSaved, video]
  );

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
