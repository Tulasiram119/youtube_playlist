/**
 * TanStack Query hooks for all remote / IDB data operations.
 *
 * Query key structure
 * -------------------
 *  channels:       ["channels"]
 *  feed:           ["feed", <sorted-channel-ids>]
 *  saved-videos:   ["saved-videos"]
 *  video-info:     ["video-info", url]
 *  is-saved:       ["is-saved", videoId]
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { storage } from "@/lib/storage";
import { Channel, SavedVideo, Course, WatchedVideo } from "@/lib/storage/types";
import { FeedVideo, FeedStreamEvent } from "@/app/api/feed/route";

// ─── Query Keys ──────────────────────────────────────────────────────────────

export const queryKeys = {
  channels: ["channels"] as const,
  feed: (channelIds: string[]) =>
    ["feed", [...channelIds].sort().join(",")] as const,
  savedVideos: ["saved-videos"] as const,
  videoInfo: (url: string) => ["video-info", url] as const,
  isSaved: (videoId: string) => ["is-saved", videoId] as const,
  courses: ["courses"] as const,
  playlist: (id: string) => ["playlist", id] as const,
  watchedVideos: ["watched-videos"] as const,
  isWatched: (videoId: string) => ["is-watched", videoId] as const,
};

// ─── Channels ─────────────────────────────────────────────────────────────────

/** Load all subscribed channels from IndexedDB. */
export function useChannels(
  options?: Partial<UseQueryOptions<Channel[]>>,
) {
  return useQuery<Channel[]>({
    queryKey: queryKeys.channels,
    queryFn: () => storage.getChannels(),
    staleTime: 1000 * 60 * 60, // channels rarely change — cache 1 h
    ...options,
  });
}

/** Add a channel: calls the /api/channel endpoint then persists to IDB. */
export function useAddChannel() {
  const queryClient = useQueryClient();

  return useMutation<Channel, Error, string>({
    mutationFn: async (url: string) => {
      const res = await fetch("/api/channel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to add channel");

      const channel: Channel = {
        id: data.id,
        url: data.url,
        name: data.name,
        uploadsPlaylistId: data.uploadsPlaylistId,
        avatarUrl: data.avatarUrl ?? undefined,
        addedAt: Date.now(),
      };
      await storage.addChannel(channel);
      return channel;
    },
    onSuccess: (channel) => {
      // Append to channel list without a full refetch
      queryClient.setQueryData<Channel[]>(queryKeys.channels, (prev = []) => [
        ...prev,
        channel,
      ]);
      // Invalidate feed so it refetches with the new channel included
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

/** Remove a channel from IDB. */
export function useRemoveChannel() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id: string) => storage.removeChannel(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData<Channel[]>(queryKeys.channels, (prev = []) =>
        prev.filter((c) => c.id !== id),
      );
      // Invalidate feed so it no longer shows this channel's videos
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

// ─── Feed (streaming) ─────────────────────────────────────────────────────────

interface FeedResult {
  videos: FeedVideo[];
}

/** Merge new videos into an existing sorted (newest-first) array, deduplicating by ID. */
function mergeVideos(existing: FeedVideo[], incoming: FeedVideo[]): FeedVideo[] {
  const seen = new Set(existing.map((v) => v.id));
  const newVideos = incoming.filter((v) => !seen.has(v.id));
  if (newVideos.length === 0) return existing;

  const merged = [...existing, ...newVideos];
  merged.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  return merged;
}

/**
 * Fetch the video feed for the given channel list via an NDJSON stream.
 *
 * Videos appear progressively as each batch of channels resolves,
 * so the user sees results within seconds instead of waiting for
 * all 50+ channels.
 *
 * Returns the standard useQuery result plus:
 * - `isStreaming` — true while the stream is still receiving chunks
 */
export function useFeed(channels: Channel[]) {
  const ids = channels.map((c) => c.id);
  const queryClient = useQueryClient();
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const queryKey = queryKeys.feed(ids);

  const streamFeed = useCallback(async (): Promise<FeedResult> => {
    // Abort any in-flight stream
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsStreaming(true);

    const res = await fetch("/api/feed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channels: channels.map((c) => ({
          id: c.id,
          name: c.name,
          uploadsPlaylistId: c.uploadsPlaylistId,
        })),
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      setIsStreaming(false);
      throw new Error("Failed to load feed");
    }

    const reader = res.body?.getReader();
    if (!reader) {
      setIsStreaming(false);
      throw new Error("Stream not available");
    }

    const decoder = new TextDecoder();
    let buffer = "";
    let allVideos: FeedVideo[] = [];

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        // Keep the last incomplete line in the buffer
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;

          try {
            const event: FeedStreamEvent = JSON.parse(line);

            if (event.type === "chunk") {
              allVideos = mergeVideos(allVideos, event.videos);
              // Update the query cache so the UI re-renders with new videos
              queryClient.setQueryData<FeedResult>(queryKey, { videos: allVideos });
            }
          } catch {
            // Skip malformed lines
          }
        }
      }
    } finally {
      reader.releaseLock();
      setIsStreaming(false);
    }

    return { videos: allVideos };
  }, [channels, queryClient, queryKey]);

  const query = useQuery<FeedResult>({
    queryKey,
    queryFn: streamFeed,
    enabled: ids.length > 0,
    staleTime: 1000 * 60 * 15, // 15 min
    gcTime: 1000 * 60 * 30,
  });

  return { ...query, isStreaming };
}

// ─── Saved Videos ─────────────────────────────────────────────────────────────

/** Load saved videos from IndexedDB, sorted newest-first. */
export function useSavedVideos() {
  return useQuery<SavedVideo[]>({
    queryKey: queryKeys.savedVideos,
    queryFn: async () => {
      const data = await storage.getSavedVideos();
      return [...data].sort((a, b) => b.savedAt - a.savedAt);
    },
    staleTime: 1000 * 60 * 60, // rarely changes from outside this tab
  });
}

/** Check whether a single video is saved (used by SaveButton). */
export function useIsVideoSaved(videoId: string) {
  return useQuery<boolean>({
    queryKey: queryKeys.isSaved(videoId),
    queryFn: () => storage.isVideoSaved(videoId),
    staleTime: Infinity, // managed entirely via cache updates below
  });
}

/** Save a video from the feed. */
export function useSaveVideo() {
  const queryClient = useQueryClient();

  return useMutation<SavedVideo, Error, FeedVideo>({
    mutationFn: async (video: FeedVideo) => {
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
      return saved;
    },
    onSuccess: (saved) => {
      // Update is-saved flag immediately
      queryClient.setQueryData(queryKeys.isSaved(saved.id), true);
      // Prepend to saved-videos list
      queryClient.setQueryData<SavedVideo[]>(
        queryKeys.savedVideos,
        (prev = []) => [saved, ...prev],
      );
    },
  });
}

/** Unsave a video. */
export function useUnsaveVideo() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (videoId: string) => storage.unsaveVideo(videoId),
    onSuccess: (_, videoId) => {
      queryClient.setQueryData(queryKeys.isSaved(videoId), false);
      queryClient.setQueryData<SavedVideo[]>(
        queryKeys.savedVideos,
        (prev = []) => prev.filter((v) => v.id !== videoId),
      );
    },
  });
}

// ─── Video Info (for AddSavedVideoDialog) ────────────────────────────────────

interface VideoInfoResult {
  id: string;
  url: string;
  title: string;
  thumbnailUrl: string;
  channelName: string;
  publishedAt: string;
}

/**
 * Fetch metadata for a YouTube URL via /api/video-info.
 * Disabled by default; call `refetch()` manually when the user submits.
 */
export function useVideoInfo(url: string) {
  return useQuery<VideoInfoResult>({
    queryKey: queryKeys.videoInfo(url),
    queryFn: async (): Promise<VideoInfoResult> => {
      const res = await fetch("/api/video-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to fetch video info");
      return data;
    },
    enabled: false,          // fetch only on explicit trigger
    staleTime: Infinity,     // video metadata doesn't change
    retry: 0,
  });
}

/** Save a video from an arbitrary URL (fetches info then persists). */
export function useSaveVideoByUrl() {
  const queryClient = useQueryClient();

  return useMutation<SavedVideo, Error, string>({
    mutationFn: async (url: string) => {
      const res = await fetch("/api/video-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to fetch video info");

      const saved: SavedVideo = {
        id: data.id,
        url: data.url,
        title: data.title,
        thumbnailUrl: data.thumbnailUrl,
        channelName: data.channelName,
        publishedAt: data.publishedAt,
        savedAt: Date.now(),
      };
      await storage.saveVideo(saved);
      return saved;
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.isSaved(saved.id), true);
      queryClient.setQueryData<SavedVideo[]>(
        queryKeys.savedVideos,
        (prev = []) => [saved, ...prev],
      );
      // Also cache the video-info result for future lookups
      queryClient.setQueryData(queryKeys.videoInfo(saved.url), {
        id: saved.id,
        url: saved.url,
        title: saved.title,
        thumbnailUrl: saved.thumbnailUrl,
        channelName: saved.channelName,
        publishedAt: saved.publishedAt,
      } satisfies VideoInfoResult);
    },
  });
}

// ─── Courses ──────────────────────────────────────────────────────────────────

export function useCourses() {
  return useQuery<Course[]>({
    queryKey: queryKeys.courses,
    queryFn: () => storage.getCourses(),
    staleTime: 1000 * 60 * 60,
  });
}

export function useAddCourse() {
  const queryClient = useQueryClient();

  return useMutation<Course, Error, string>({
    mutationFn: async (url: string) => {
      const res = await fetch("/api/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to add course");

      const course: Course = {
        id: data.id,
        url: data.url,
        title: data.title,
        channelName: data.channelName,
        thumbnailUrl: data.thumbnailUrl,
        addedAt: Date.now(),
      };
      await storage.addCourse(course);
      return course;
    },
    onSuccess: (course) => {
      queryClient.setQueryData<Course[]>(queryKeys.courses, (prev = []) => [
        ...prev,
        course,
      ]);
    },
  });
}

export function useRemoveCourse() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id: string) => storage.removeCourse(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData<Course[]>(queryKeys.courses, (prev = []) =>
        prev.filter((c) => c.id !== id),
      );
    },
  });
}

export function usePlaylistVideos(playlistId: string) {
  return useQuery({
    queryKey: queryKeys.playlist(playlistId),
    queryFn: async () => {
      const res = await fetch("/api/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: `https://youtube.com/playlist?list=${playlistId}` }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to fetch playlist videos");
      return data.videos;
    },
    enabled: !!playlistId,
    staleTime: 1000 * 60 * 15,
  });
}

// ─── Watched Videos ───────────────────────────────────────────────────────────

export function useWatchedVideos() {
  return useQuery<WatchedVideo[]>({
    queryKey: queryKeys.watchedVideos,
    queryFn: () => storage.getWatchedVideos(),
  });
}

export function useIsVideoWatched(videoId: string) {
  return useQuery<boolean>({
    queryKey: queryKeys.isWatched(videoId),
    queryFn: () => storage.isVideoWatched(videoId),
    staleTime: Infinity,
  });
}

export function useMarkVideoWatched() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (videoId: string) => storage.markVideoWatched(videoId),
    onSuccess: (_, videoId) => {
      queryClient.setQueryData(queryKeys.isWatched(videoId), true);
      queryClient.invalidateQueries({ queryKey: queryKeys.watchedVideos });
    },
  });
}

export function useUnmarkVideoWatched() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (videoId: string) => storage.unmarkVideoWatched(videoId),
    onSuccess: (_, videoId) => {
      queryClient.setQueryData(queryKeys.isWatched(videoId), false);
      queryClient.invalidateQueries({ queryKey: queryKeys.watchedVideos });
    },
  });
}
