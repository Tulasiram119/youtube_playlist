"use client";

import {
  usePlaylistVideos,
  useCourses,
  useWatchedVideos,
  useMarkVideoWatched,
  useUnmarkVideoWatched,
} from "@/lib/hooks";
import { PageHeader } from "@/components/page-header";
import { Loader2, ArrowLeft, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

interface PlaylistVideo {
  id: string;
  title: string;
  channelName: string;
  thumbnailUrl?: string;
  publishedAt: string;
  position: number;
}

export function CourseDetailClient({ id }: { id: string }) {
  const { data: courses } = useCourses();
  const course = courses?.find((c) => c.id === id);

  const { data: videos, isLoading: isVideosLoading } =
    usePlaylistVideos(id) as { data: PlaylistVideo[] | undefined; isLoading: boolean };
  const { data: watchedVideos } = useWatchedVideos();

  const { mutate: markWatched, isPending: isMarking } = useMarkVideoWatched();
  const { mutate: unmarkWatched, isPending: isUnmarking } = useUnmarkVideoWatched();

  const watchedSet = useMemo(() => {
    return new Set(watchedVideos?.map((v) => v.id) || []);
  }, [watchedVideos]);

  const progress = useMemo(() => {
    if (!videos?.length) return 0;
    const watchedCount = videos.filter((v) => watchedSet.has(v.id)).length;
    return Math.round((watchedCount / videos.length) * 100);
  }, [videos, watchedSet]);

  if (!course && !isVideosLoading) {
    return (
      <div className="text-center py-20 text-yt-spec-text-secondary">
        Course not found
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 text-sm text-yt-spec-text-secondary hover:text-yt-spec-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="size-4" />
          Back to Courses
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <PageHeader
            title={course?.title || "Loading..."}
            description={course?.channelName || ""}
          />
          <div className="flex items-center gap-3 bg-yt-spec-badge-chip-background px-4 py-2 rounded-full border border-yt-spec-outline">
            <div className="text-sm font-medium text-yt-spec-text-primary">
              Progress: {progress}%
            </div>
            <div className="w-24 h-2 bg-yt-spec-button-chip-background-hover rounded-full overflow-hidden">
              <div
                className="h-full bg-yt-spec-call-to-action transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {isVideosLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-yt-spec-text-secondary" />
        </div>
      ) : (
        <div className="flex flex-col gap-3 mt-8">
          {videos?.map((video: PlaylistVideo, index: number) => {
            const isWatched = watchedSet.has(video.id);
            return (
              <div
                key={video.id}
                className={`flex gap-4 p-4 rounded-xl border transition-colors ${
                  isWatched
                    ? "bg-yt-spec-base-background border-yt-spec-outline opacity-75"
                    : "bg-yt-spec-surface-card border-yt-spec-outline hover:border-yt-spec-text-secondary"
                }`}
              >
                <div className="flex-shrink-0 flex items-center justify-center w-8 text-yt-spec-text-secondary font-medium">
                  {index + 1}
                </div>

                <a
                  href={`https://youtube.com/watch?v=${video.id}&list=${id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 relative w-40 aspect-video rounded-lg overflow-hidden bg-yt-spec-badge-chip-background group"
                >
                  {video.thumbnailUrl && (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                </a>

                <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                  <div>
                    <a
                      href={`https://youtube.com/watch?v=${video.id}&list=${id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-base font-medium text-yt-spec-text-primary hover:text-yt-spec-call-to-action line-clamp-2"
                    >
                      {video.title}
                    </a>
                  </div>

                  <div className="flex items-center justify-end mt-2">
                    <button
                      onClick={() => {
                        if (isWatched) {
                          unmarkWatched(video.id);
                        } else {
                          markWatched(video.id);
                        }
                      }}
                      disabled={isMarking || isUnmarking}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        isWatched
                          ? "bg-yt-spec-badge-chip-background text-yt-spec-text-primary hover:bg-yt-spec-button-chip-background-hover"
                          : "bg-yt-spec-call-to-action/10 text-yt-spec-call-to-action hover:bg-yt-spec-call-to-action/20"
                      }`}
                    >
                      {isWatched ? (
                        <>
                          <CheckCircle2 className="size-4 text-green-500" />
                          Watched
                        </>
                      ) : (
                        <>
                          <Circle className="size-4" />
                          Mark Watched
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
