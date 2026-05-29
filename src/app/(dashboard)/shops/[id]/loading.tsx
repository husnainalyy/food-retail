import { PageSkeleton } from "@/components/common/page-skeleton";
import { PageContainer } from "@/components/common/page-container";

export default function ShopDetailLoading() {
  return (
    <PageContainer size="narrow">
      <PageSkeleton rows={6} />
    </PageContainer>
  );
}
