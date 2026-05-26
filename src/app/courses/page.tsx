import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { GraduationCap } from "lucide-react";

export default function CoursesPage() {
  return (
    <PageLayout>
      <div className="mb-8">
        <PageHeader
          title="Courses"
          description="Structured playlists and learning paths from YouTube."
        />
      </div>
      <EmptyState
        icon={GraduationCap}
        title="No courses enrolled"
        description="Enroll in a course playlist to track your progress here."
      />
    </PageLayout>
  );
}
