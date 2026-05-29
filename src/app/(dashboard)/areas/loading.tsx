import { PageSkeleton } from "@/components/common/page-skeleton";
import { PageContainer } from "@/components/common/page-container";

export default function AreasLoading() {
  return (
    <PageContainer>
      <PageSkeleton rows={4} />
    </PageContainer>
  );
}
