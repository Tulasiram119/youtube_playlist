import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { PageLayout } from "@/components/page-layout";
import {
  StatusPage,
  statusPageActionPrimaryClassName,
} from "@/components/status-page";

export default function NotFound() {
  return (
    <PageLayout>
      <StatusPage
        code="404"
        title="Page not found"
        description="The page you are looking for does not exist or may have been moved."
        icon={FileQuestion}
        actions={
          <Link href="/courses" className={statusPageActionPrimaryClassName}>
            Go to Courses
          </Link>
        }
      />
    </PageLayout>
  );
}
