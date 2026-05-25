"use client";

import { useState, useEffect } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { AddFeedDialog } from "@/components/add-feed-dialog";
import { Users, Trash2, Loader2, ExternalLink } from "lucide-react";
import { storage } from "@/lib/storage";
import { Channel } from "@/lib/storage/types";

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
      <div className="mb-12 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <PageHeader
          title="Subscriptions"
          description="Channels you follow and their latest content."
          className="mb-0"
        />
        <AddFeedDialog onAdded={handleAdded} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-yt-spec-text-secondary" />
        </div>
      ) : channels.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No subscriptions yet"
          description="Add channels you care about to build your subscription list."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((channel) => (
            <div
              key={channel.id}
              className="group flex items-center justify-between rounded-3xl border border-yt-spec-outline bg-yt-spec-surface-card p-5 shadow-yt-elevated transition-all duration-300 hover:-translate-y-1 hover:border-yt-spec-10-percent-layer hover:shadow-lg"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-yt-spec-additive-background text-xl font-bold text-yt-spec-text-primary transition-colors group-hover:bg-yt-spec-button-chip-background-hover">
                  {channel.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-yt-spec-text-primary text-base">
                    {channel.name}
                  </h3>
                  <a
                    href={channel.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs font-medium text-yt-spec-text-secondary hover:text-yt-spec-call-to-action transition-colors mt-1"
                  >
                    Visit Channel
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              </div>
              <button
                onClick={() => handleRemove(channel.id)}
                className="ml-4 shrink-0 rounded-full p-2.5 text-yt-spec-text-disabled transition-all hover:bg-yt-spec-error-indicator/10 hover:text-yt-spec-error-indicator focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-error-indicator"
                title="Unsubscribe"
              >
                <Trash2 className="size-5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
}
