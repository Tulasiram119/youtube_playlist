"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { storage } from "@/lib/storage";
import { Channel } from "@/lib/storage/types";

export function AddFeedDialog({ onAdded }: { onAdded?: (channel: Channel) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const openDialog = () => {
    dialogRef.current?.showModal();
    setUrl("");
    setError("");
  };

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  useEffect(() => {
    const handleBackdropClick = (e: MouseEvent) => {
      // Close if clicked directly on the dialog background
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
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to add channel");
      }
      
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
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={openDialog}
        className="flex shrink-0 items-center gap-2 rounded-full bg-yt-spec-call-to-action px-6 py-3 text-sm font-semibold text-yt-spec-static-white shadow-yt-elevated transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background"
      >
        <Plus className="size-4" />
        <span>Add Feed</span>
      </button>

      <dialog
        ref={dialogRef}
        className="backdrop:bg-black/50 backdrop:backdrop-blur-sm bg-transparent p-0 m-auto max-w-lg w-full rounded-2xl shadow-2xl open:animate-fade-in-up"
      >
        <div className="bg-yt-spec-base-background text-yt-spec-text-primary rounded-2xl border border-yt-spec-outline p-6 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Add YouTube Channel</h2>
            <button
              onClick={closeDialog}
              className="rounded-full p-2 text-yt-spec-text-secondary hover:bg-yt-spec-button-chip-background-hover hover:text-yt-spec-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action"
            >
              <X className="size-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="url" className="block text-sm font-medium text-yt-spec-text-secondary">
                Channel URL
              </label>
              <input
                id="url"
                type="url"
                required
                placeholder="https://youtube.com/@mkbhd"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full rounded-xl border border-yt-spec-outline bg-yt-spec-surface-card px-4 py-3 text-sm text-yt-spec-text-primary placeholder:text-yt-spec-text-disabled focus:border-yt-spec-call-to-action focus:outline-none focus:ring-1 focus:ring-yt-spec-call-to-action transition-all"
              />
              {error && <p className="text-sm font-medium text-yt-spec-error-indicator">{error}</p>}
            </div>
            
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center gap-2 rounded-full bg-yt-spec-text-primary px-6 py-2.5 text-sm font-bold text-yt-spec-base-background transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action focus-visible:ring-offset-2 focus-visible:ring-offset-yt-spec-base-background"
              >
                {isLoading && <Loader2 className="size-4 animate-spin" />}
                <span>{isLoading ? "Adding..." : "Add Channel"}</span>
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
