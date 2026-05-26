"use client";

import { useState } from "react";
import { FeedVideo } from "@/app/api/feed/route";
import { SaveButton } from "@/components/save-button";

function formatRelativeTime(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 4) return `${weeks}w ago`;
  if (months < 12) return `${months}mo ago`;
  return `${years}y ago`;
}

export function VideoCard({ video }: { video: FeedVideo }) {
  const [imgError, setImgError] = useState(false);
  const fallbackThumbnail = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;

  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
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

        {/* Duration-style overlay gradient at bottom */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Save button — always visible on mobile, hover-reveal on desktop */}
        <div className="absolute right-2 top-2 sm:translate-y-1 sm:opacity-0 sm:transition-all sm:duration-200 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          <SaveButton video={video} />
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
            {formatRelativeTime(video.publishedAt)}
          </p>
        </div>
      </div>
    </a>
  );
}
