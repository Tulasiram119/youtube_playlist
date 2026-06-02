"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { useEffect } from "react";
import { PageLayout } from "@/components/page-layout";
import {
  StatusPage,
  statusPageActionPrimaryClassName,
  statusPageActionSecondaryClassName,
} from "@/components/status-page";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageLayout>
      <StatusPage
        code="Error"
        title="Something went wrong"
        description="An unexpected error occurred. You can try again or return to your courses."
        icon={AlertTriangle}
        actions={
          <>
            <button
              type="button"
              onClick={reset}
              className={statusPageActionPrimaryClassName}
            >
              Try again
            </button>
            <Link href="/courses" className={statusPageActionSecondaryClassName}>
              Go to Courses
            </Link>
          </>
        }
      />
    </PageLayout>
  );
}
