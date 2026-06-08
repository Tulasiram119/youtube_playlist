"use client";

import { useRef, useState } from "react";
import { useCourses, useRemoveCourse, useAddCourse } from "@/lib/hooks";
import { EmptyState } from "@/components/empty-state";
import { GraduationCap, Loader2, PlayCircle, Trash2, Download, Upload, CheckCircle2, XCircle } from "lucide-react";
import { AddCourseDialog } from "@/components/add-course-dialog";
import { PageHeader } from "@/components/page-header";
import Link from "next/link";

function exportCoursesCsv(courses: { id: string; url: string }[]) {
  const header = "Course Id,Course Url";
  const rows = courses.map((c) => `${c.id},${c.url}`);
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "courses.csv";
  a.click();
  URL.revokeObjectURL(url);
}

interface ImportResult {
  added: number;
  skipped: number;
  failed: number;
}

export function CoursesClient() {
  const { data: courses = [], isLoading } = useCourses();
  const { mutate: removeCourse } = useRemoveCourse();
  const { mutateAsync: addCourse } = useAddCourse();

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
    const urlColIndex = headers.indexOf("course url");
    const idColIndex = headers.indexOf("course id");
    if (urlColIndex === -1) return;

    const existingIds = new Set(courses.map((c) => c.id));

    let added = 0;
    let skipped = 0;
    let failed = 0;

    setImporting(true);
    setImportResult(null);

    for (const line of dataLines) {
      if (!line.trim()) continue;
      const cols = line.split(",").map((c) => c.trim());
      const courseUrl = cols[urlColIndex];
      const courseId = idColIndex !== -1 ? cols[idColIndex] : undefined;

      if (!courseUrl) continue;

      if (courseId && existingIds.has(courseId)) {
        skipped++;
        continue;
      }

      try {
        const course = await addCourse(courseUrl);
        existingIds.add(course.id);
        added++;
      } catch {
        failed++;
      }
    }

    setImporting(false);
    setImportResult({ added, skipped, failed });
  }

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
            title="Import courses from CSV"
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
          {courses.length > 0 && (
            <button
              onClick={() => exportCoursesCsv(courses)}
              title="Export courses as CSV"
              className="inline-flex items-center gap-2 rounded-lg border border-yt-spec-outline bg-yt-spec-surface-card px-3.5 py-2 text-xs font-medium text-yt-spec-text-secondary transition-all hover:border-yt-spec-call-to-action/60 hover:text-yt-spec-call-to-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yt-spec-call-to-action"
            >
              <Download className="size-3.5" />
              Export CSV
            </button>
          )}
          <AddCourseDialog />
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
                  <span className="font-semibold">{importResult.skipped}</span> already added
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
