"use client";

import { useState } from "react";
import { FeedVideo } from "@/app/api/feed/route";

function formatRelativeTime(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  if (days < 7) return `${days} day${days !== 1 ? "s" : ""} ago`;
  if (weeks < 4) return `${weeks} week${weeks !== 1 ? "s" : ""} ago`;
  if (months < 12) return `${months} month${months !== 1 ? "s" : ""} ago`;
  return `${years} year${years !== 1 ? "s" : ""} ago`;
}

export function VideoCard({ video }: { video: FeedVideo }) {
  const [imgError, setImgError] = useState(false);

  const fallbackThumbnail = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;

  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col gap-3 rounded-xl transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-yt-spec-surface-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgError ? fallbackThumbnail : video.thumbnailUrl}
          alt={video.title}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      {/* Meta */}
      <div className="flex flex-col gap-1 px-0.5">
        <h3
          className="line-clamp-2 text-sm font-semibold leading-snug text-yt-spec-text-primary group-hover:text-yt-spec-call-to-action transition-colors"
          title={video.title}
        >
          {video.title}
        </h3>
        <p className="text-xs text-yt-spec-text-secondary">{video.channelName}</p>
        <p className="text-xs text-yt-spec-text-disabled">
          {formatRelativeTime(video.publishedAt)}
        </p>
      </div>
    </a>
  );
}
