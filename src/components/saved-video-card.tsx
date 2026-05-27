"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { SavedVideo } from "@/lib/storage/types";

interface SavedVideoCardProps {
  video: SavedVideo;
  onRemove: (id: string) => void;
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function SavedVideoCard({ video, onRemove }: SavedVideoCardProps) {
  const [imgError, setImgError] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const fallbackThumbnail = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;

  const handleRemove = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsRemoving(true);
    await new Promise((r) => setTimeout(r, 150));
    onRemove(video.id);
  };

  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ opacity: isRemoving ? 0.3 : 1, transition: "opacity 0.15s" }}
      className="group flex flex-col gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-yt-spec-surface-card ring-1 ring-yt-spec-outline/50 transition-all duration-300 group-hover:ring-yt-spec-call-to-action/30 group-hover:shadow-[0_8px_32px_rgba(0,0,0,0.15)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgError ? fallbackThumbnail : video.thumbnailUrl}
          alt={video.title}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          loading="lazy"
        />

        {/* Bottom gradient */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Remove button — always visible on mobile, hover-reveal on desktop */}
        <div className="absolute right-2 top-2 sm:translate-y-1 sm:opacity-0 sm:transition-all sm:duration-200 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          <button
            onClick={handleRemove}
            disabled={isRemoving}
            title="Remove from saved"
            aria-label="Remove from saved"
            className="flex size-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-all hover:bg-yt-spec-error-indicator hover:scale-110 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-error-indicator"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Meta */}
      <div className="flex gap-2.5 px-0.5">
        {/* Channel initial avatar */}
        <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-yt-spec-additive-background text-[11px] font-bold text-yt-spec-text-secondary ring-1 ring-yt-spec-outline/50">
          {video.channelName.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className="line-clamp-2 text-sm font-semibold leading-snug text-yt-spec-text-primary transition-colors duration-200 group-hover:text-yt-spec-call-to-action"
            title={video.title}
          >
            {video.title}
          </h3>
          <p className="mt-0.5 truncate text-xs text-yt-spec-text-secondary">
            {video.channelName}
          </p>
          <p className="text-xs text-yt-spec-text-disabled">
            Saved {formatDate(video.savedAt)}
          </p>
        </div>
      </div>
    </a>
  );
}
