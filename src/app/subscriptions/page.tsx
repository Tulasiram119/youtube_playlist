"use client";

import { useState, useEffect } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { AddFeedDialog } from "@/components/add-feed-dialog";
import { Users, Trash2, Loader2, ExternalLink } from "lucide-react";
import { storage } from "@/lib/storage";
import { Channel } from "@/lib/storage/types";

// Deterministic colour from channel name initial
const AVATAR_COLOURS = [
  "bg-blue-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-orange-500",
  "bg-teal-500",
  "bg-green-500",
  "bg-red-500",
  "bg-yellow-500",
];

function avatarColour(name: string): string {
  const code = name.charCodeAt(0) || 0;
  return AVATAR_COLOURS[code % AVATAR_COLOURS.length];
}

export default function SubscriptionsPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    storage.getChannels().then((data) => {
      setChannels(data);
      setIsLoading(false);
    });
  }, []);

  const handleAdded = (channel: Channel) => {
    setChannels((prev) => [...prev, channel]);
  };

  const handleRemove = async (id: string) => {
    await storage.removeChannel(id);
    setChannels((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <PageLayout>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Subscriptions"
          description="Channels you follow and their latest content."
          className="mb-0"
        />
        <AddFeedDialog onAdded={handleAdded} />
      </div>

      {/* Channel count */}
      {!isLoading && channels.length > 0 && (
        <p className="mb-6 text-xs font-medium text-yt-spec-text-disabled">
          {channels.length} channel{channels.length !== 1 ? "s" : ""}
        </p>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center gap-3 py-24">
          <Loader2 className="size-7 animate-spin text-yt-spec-text-disabled" />
          <p className="text-sm text-yt-spec-text-disabled">Loading channels…</p>
        </div>
      ) : channels.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No subscriptions yet"
          description="Add channels you care about to build your subscription list."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((channel, i) => (
            <div
              key={channel.id}
              style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
              className="group flex items-center gap-3.5 rounded-xl border border-yt-spec-outline bg-yt-spec-surface-card p-4 transition-all duration-200 hover:border-yt-spec-outline/80 hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] animate-[fade-in-up_0.4s_cubic-bezier(0.16,1,0.3,1)_both]"
            >
              {/* Avatar */}
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-full text-base font-bold text-white ${avatarColour(channel.name)}`}
              >
                {channel.name.charAt(0).toUpperCase()}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-yt-spec-text-primary">
                  {channel.name}
                </h3>
                <a
                  href={channel.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-yt-spec-text-secondary transition-colors hover:text-yt-spec-call-to-action"
                >
                  Visit channel
                  <ExternalLink className="size-2.5" />
                </a>
              </div>

              {/* Remove */}
              <button
                onClick={() => handleRemove(channel.id)}
                title="Unsubscribe"
                className="ml-auto shrink-0 rounded-full p-2 text-yt-spec-text-disabled opacity-0 transition-all group-hover:opacity-100 hover:bg-yt-spec-error-indicator/10 hover:text-yt-spec-error-indicator focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-error-indicator"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
}
