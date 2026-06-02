import { PageLayout } from "@/components/page-layout";
import { CourseDetailClient } from "./client";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <PageLayout>
      <CourseDetailClient id={id} />
    </PageLayout>
  );
}
