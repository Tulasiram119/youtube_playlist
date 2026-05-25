import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { Bookmark } from "lucide-react";

export default function SavedVideosPage() {
  return (
    <PageLayout>
      <PageHeader
        title="Saved Videos"
        description="Videos you bookmarked to watch later."
      />
      <EmptyState
        icon={Bookmark}
        title="No saved videos"
        description="Save videos from your feed to find them here anytime."
      />
    </PageLayout>
  );
}
