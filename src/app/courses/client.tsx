"use client";

import { useCourses } from "@/lib/hooks";
import { EmptyState } from "@/components/empty-state";
import { GraduationCap, Loader2, PlayCircle, Trash2 } from "lucide-react";
import { AddCourseDialog } from "@/components/add-course-dialog";
import { PageHeader } from "@/components/page-header";
import Link from "next/link";
import { useRemoveCourse } from "@/lib/hooks";

export function CoursesClient() {
  const { data: courses, isLoading } = useCourses();
  const { mutate: removeCourse } = useRemoveCourse();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-yt-spec-text-secondary" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Courses"
          description="Structured playlists and learning paths from YouTube."
        />
        <AddCourseDialog />
      </div>

      {!courses?.length ? (
        <EmptyState
          icon={GraduationCap}
          title="No courses enrolled"
          description="Enroll in a course playlist to track your progress here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => (
            <div
              key={course.id}
              className="group relative flex flex-col overflow-hidden rounded-xl bg-yt-spec-surface-card border border-yt-spec-outline transition-all hover:bg-yt-spec-button-chip-background-hover"
            >
              <Link href={`/courses/${course.id}`} className="block aspect-video w-full overflow-hidden bg-yt-spec-badge-chip-background relative">
                {course.thumbnailUrl ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <PlayCircle className="size-12 text-yt-spec-text-disabled" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 flex items-center justify-center">
                  <PlayCircle className="size-12 text-white" />
                </div>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <Link href={`/courses/${course.id}`} className="group-hover:text-yt-spec-text-primary">
                  <h3 className="line-clamp-2 text-base font-medium text-yt-spec-text-primary mb-1">
                    {course.title}
                  </h3>
                  <p className="line-clamp-1 text-sm text-yt-spec-text-secondary">
                    {course.channelName}
                  </p>
                </Link>
                <div className="mt-auto pt-4 flex justify-end">
                   <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeCourse(course.id);
                    }}
                    className="rounded-full p-2 text-yt-spec-text-secondary hover:bg-yt-spec-badge-chip-background hover:text-yt-spec-error-indicator transition-colors"
                    title="Remove course"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
