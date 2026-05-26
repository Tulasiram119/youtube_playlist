"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { storage } from "@/lib/storage";
import { Channel } from "@/lib/storage/types";

export function AddFeedDialog({ onAdded }: { onAdded?: (channel: Channel) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const openDialog = () => {
    dialogRef.current?.showModal();
    setUrl("");
    setError("");
    // Focus input after dialog opens
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const closeDialog = () => dialogRef.current?.close();

  useEffect(() => {
    const handleBackdropClick = (e: MouseEvent) => {
      if (e.target === dialogRef.current) closeDialog();
    };
    const dialog = dialogRef.current;
    dialog?.addEventListener("click", handleBackdropClick);
    return () => dialog?.removeEventListener("click", handleBackdropClick);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/channel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to add channel");

      const channel: Channel = {
        id: data.id,
        url: data.url,
        rssUrl: data.rssUrl,
        name: data.name,
        addedAt: Date.now(),
      };

      await storage.addChannel(channel);
      onAdded?.(channel);
      closeDialog();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        id="add-feed-btn"
        onClick={openDialog}
        className="flex shrink-0 items-center gap-2 rounded-full bg-yt-spec-call-to-action px-5 py-2.5 text-sm font-semibold text-yt-spec-static-white transition-all duration-200 hover:brightness-110 hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background"
      >
        <Plus className="size-4" />
        Add Feed
      </button>

      <dialog
        ref={dialogRef}
        className="backdrop:bg-black/60 backdrop:backdrop-blur-sm bg-transparent p-0 m-auto max-w-md w-[calc(100%-2rem)] rounded-2xl open:animate-[scale-in_0.2s_cubic-bezier(0.16,1,0.3,1)_both]"
      >
        <div className="bg-yt-spec-base-background rounded-2xl border border-yt-spec-outline shadow-[0_24px_64px_rgba(0,0,0,0.2)] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-yt-spec-outline px-5 py-4">
            <h2 className="text-base font-semibold text-yt-spec-text-primary">
              Add YouTube Channel
            </h2>
            <button
              onClick={closeDialog}
              className="flex size-8 items-center justify-center rounded-full text-yt-spec-text-secondary transition-colors hover:bg-yt-spec-button-chip-background-hover hover:text-yt-spec-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="feed-url"
                className="block text-sm font-medium text-yt-spec-text-secondary"
              >
                Channel URL
              </label>
              <input
                ref={inputRef}
                id="feed-url"
                type="url"
                required
                placeholder="https://youtube.com/@mkbhd"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full rounded-lg border border-yt-spec-outline bg-yt-spec-surface-card px-3.5 py-2.5 text-sm text-yt-spec-text-primary placeholder:text-yt-spec-text-disabled transition-all focus:border-yt-spec-call-to-action focus:outline-none focus:ring-2 focus:ring-yt-spec-call-to-action/20"
              />
              {error && (
                <p className="flex items-start gap-1.5 text-xs font-medium text-yt-spec-error-indicator">
                  {error}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={closeDialog}
                className="rounded-full px-4 py-2 text-sm font-medium text-yt-spec-text-secondary transition-colors hover:bg-yt-spec-button-chip-background-hover hover:text-yt-spec-text-primary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center gap-2 rounded-full bg-yt-spec-call-to-action px-5 py-2 text-sm font-semibold text-yt-spec-static-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action"
              >
                {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                {isLoading ? "Adding…" : "Add Channel"}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
