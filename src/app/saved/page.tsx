"use client";

import { useRef, useState } from "react";
import { Bookmark, Loader2, Download, Upload, CheckCircle2, XCircle } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { AddSavedVideoDialog } from "@/components/add-saved-video-dialog";
import { SavedVideoCard } from "@/components/saved-video-card";
import { useSavedVideos, useUnsaveVideo, useSaveVideoByUrl } from "@/lib/hooks";

function exportSavedVideosCsv(videos: { id: string; url: string }[]) {
  const header = "Video Id,Video Url";
  const rows = videos.map((v) => `${v.id},${v.url}`);
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "saved_videos.csv";
  a.click();
  URL.revokeObjectURL(url);
}

interface ImportResult {
  added: number;
  skipped: number;
  failed: number;
}

export default function SavedVideosPage() {
  const { data: videos = [], isLoading } = useSavedVideos();
  const { mutate: unsave } = useUnsaveVideo();
  const { mutateAsync: saveVideo } = useSaveVideoByUrl();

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

    const headers = headerLine.split(",").map((h) => h.trim().toLowerCase());
    const urlColIndex = headers.indexOf("video url");
    const idColIndex = headers.indexOf("video id");
    if (urlColIndex === -1) return;

    const existingIds = new Set(videos.map((v) => v.id));

    let added = 0;
    let skipped = 0;
    let failed = 0;

    setImporting(true);
    setImportResult(null);

    for (const line of dataLines) {
      if (!line.trim()) continue;
      const cols = line.split(",").map((c) => c.trim());
      const videoUrl = cols[urlColIndex];
      const videoId = idColIndex !== -1 ? cols[idColIndex] : undefined;

      if (!videoUrl) continue;

      if (videoId && existingIds.has(videoId)) {
        skipped++;
        continue;
      }

      try {
        const video = await saveVideo(videoUrl);
        existingIds.add(video.id);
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
          title="Saved"
          description="Videos you bookmarked to watch later."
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
            title="Import saved videos from CSV"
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
          {videos.length > 0 && (
            <button
              onClick={() => exportSavedVideosCsv(videos)}
              title="Export saved videos as CSV"
              className="inline-flex items-center gap-2 rounded-lg border border-yt-spec-outline bg-yt-spec-surface-card px-3.5 py-2 text-xs font-medium text-yt-spec-text-secondary transition-all hover:border-yt-spec-call-to-action/60 hover:text-yt-spec-call-to-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action"
            >
              <Download className="size-3.5" />
              Export CSV
            </button>
          )}
          <AddSavedVideoDialog />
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
                  <span className="font-semibold">{importResult.skipped}</span> already saved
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
