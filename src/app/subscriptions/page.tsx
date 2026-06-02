"use client";

import { useRef, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { AddFeedDialog } from "@/components/add-feed-dialog";
import { Users, Trash2, Loader2, ExternalLink, Download, Upload, CheckCircle2, XCircle } from "lucide-react";
import { useChannels, useRemoveChannel, useAddChannel } from "@/lib/hooks";
import Image from "next/image";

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

function exportChannelsCsv(channels: { id: string; url: string }[]) {
  const header = "Channel Id,Channel Url";
  const rows = channels.map(
    (c) => `${c.id},${c.url}`
  );
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "channels.csv";
  a.click();
  URL.revokeObjectURL(url);
}

interface ImportResult {
  added: number;
  skipped: number;
  failed: number;
}

export default function SubscriptionsPage() {
  const { data: channels = [], isLoading } = useChannels();
  const { mutate: removeChannel } = useRemoveChannel();
  const { mutateAsync: addChannel } = useAddChannel();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  async function handleImportCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!fileInputRef.current) return;
    fileInputRef.current.value = ""; // reset so same file can be picked again
    if (!file) return;

    const text = await file.text();
    const [headerLine, ...dataLines] = text.trim().split("\n");

    // Locate the "Channel Url" column (case-insensitive, trimmed)
    const headers = headerLine.split(",").map((h) => h.trim().toLowerCase());
    const urlColIndex = headers.indexOf("channel url");
    const idColIndex = headers.indexOf("channel id");
    if (urlColIndex === -1) return; // not a valid export file

    const existingIds = new Set(channels.map((c) => c.id));

    let added = 0;
    let skipped = 0;
    let failed = 0;

    setImporting(true);
    setImportResult(null);

    for (const line of dataLines) {
      if (!line.trim()) continue;
      const cols = line.split(",").map((c) => c.trim());
      const channelUrl = cols[urlColIndex];
      const channelId = idColIndex !== -1 ? cols[idColIndex] : undefined;

      if (!channelUrl) continue;

      // Skip if already subscribed (by id when available, otherwise we proceed)
      if (channelId && existingIds.has(channelId)) {
        skipped++;
        continue;
      }

      try {
        const channel = await addChannel(channelUrl);
        existingIds.add(channel.id); // prevent double-add within the same import
        added++;
      } catch {
        failed++;
      }
    }

    setImporting(false);
    setImportResult({ added, skipped, failed });
  }

  return (
    <PageLayout>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Subscriptions"
          description="Channels you follow and their latest content."
          className="mb-0"
        />
        <div className="flex items-center gap-2">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleImportCsv}
          />

          {/* Import CSV */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            title="Import channels from CSV"
            className="inline-flex items-center gap-2 rounded-lg border border-yt-spec-outline bg-yt-spec-surface-card px-3.5 py-2 text-xs font-medium text-yt-spec-text-secondary transition-all hover:border-yt-spec-call-to-action/60 hover:text-yt-spec-call-to-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action disabled:pointer-events-none disabled:opacity-50"
          >
            {importing ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Upload className="size-3.5" />
            )}
            {importing ? "Importing…" : "Import CSV"}
          </button>

          {/* Export CSV */}
          {channels.length > 0 && (
            <button
              onClick={() => exportChannelsCsv(channels)}
              title="Export channels as CSV"
              className="inline-flex items-center gap-2 rounded-lg border border-yt-spec-outline bg-yt-spec-surface-card px-3.5 py-2 text-xs font-medium text-yt-spec-text-secondary transition-all hover:border-yt-spec-call-to-action/60 hover:text-yt-spec-call-to-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action"
            >
              <Download className="size-3.5" />
              Export CSV
            </button>
          )}
          <AddFeedDialog />
        </div>
      </div>

      {/* Import result banner */}
      {importResult && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-yt-spec-outline bg-yt-spec-surface-card p-4 text-sm animate-[fade-in-up_0.3s_cubic-bezier(0.16,1,0.3,1)_both]">
          {importResult.failed > 0 && importResult.added === 0 ? (
            <XCircle className="mt-0.5 size-4 shrink-0 text-yt-spec-error-indicator" />
          ) : (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-500" />
          )}
          <div className="flex-1">
            <p className="font-medium text-yt-spec-text-primary">
              Import complete
            </p>
            <p className="mt-0.5 text-xs text-yt-spec-text-secondary">
              {importResult.added > 0 && (
                <span className="mr-3">
                  <span className="font-semibold text-green-500">{importResult.added}</span> added
                </span>
              )}
              {importResult.skipped > 0 && (
                <span className="mr-3">
                  <span className="font-semibold">{importResult.skipped}</span> already subscribed
                </span>
              )}
              {importResult.failed > 0 && (
                <span>
                  <span className="font-semibold text-yt-spec-error-indicator">{importResult.failed}</span> failed
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => setImportResult(null)}
            className="text-xs text-yt-spec-text-disabled hover:text-yt-spec-text-secondary"
          >
            ✕
          </button>
        </div>
      )}

      {/* Channel count */}
      {!isLoading && channels.length > 0 && (
        <p className="mb-6 text-xs font-medium text-yt-spec-text-disabled">
          {channels.length} channel{channels.length !== 1 ? "s" : ""}
        </p>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center gap-3 py-24">
          <Loader2 className="size-7 animate-spin text-yt-spec-text-disabled" />
          <p className="text-sm text-yt-spec-text-disabled">
            Loading channels…
          </p>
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
              {channel.avatarUrl ? (
                <Image
                  src={channel.avatarUrl}
                  alt={channel.name}
                  width={44}
                  height={44}
                  className="size-11 shrink-0 rounded-full object-cover ring-2 ring-yt-spec-outline"
                  unoptimized
                />
              ) : (
                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-full text-base font-bold text-white ${avatarColour(channel.name)}`}
                >
                  {channel.name.charAt(0).toUpperCase()}
                </div>
              )}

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
                onClick={() => removeChannel(channel.id)}
                title="Unsubscribe"
                className="ml-auto shrink-0 rounded-full p-2 text-yt-spec-text-disabled opacity-100 transition-all sm:opacity-0 sm:group-hover:opacity-100 hover:bg-yt-spec-error-indicator/10 hover:text-yt-spec-error-indicator focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-error-indicator"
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
