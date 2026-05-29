import { PageSkeleton } from "@/components/common/page-skeleton";
import { PageContainer } from "@/components/common/page-container";

export default function ShopsLoading() {
  return (
    <PageContainer size="wide">
      <PageSkeleton rows={5} />
    </PageContainer>
  );
}
