import { PageSkeleton } from "@/components/common/page-skeleton";
import { PageContainer } from "@/components/common/page-container";

export default function DistributorsLoading() {
  return (
    <PageContainer>
      <PageSkeleton rows={6} />
    </PageContainer>
  );
}
