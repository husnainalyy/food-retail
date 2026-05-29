import Link from "next/link";

import { PageContainer } from "@/components/common/page-container";
import { EmptyState } from "@/components/common/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ShopNotFound() {
  return (
    <PageContainer size="narrow">
      <EmptyState
        title="Shop not found"
        description="This shop may have been deleted or the link is incorrect."
        action={
          <Link href="/shops" className={cn(buttonVariants(), "min-h-11")}>
            Back to shops
          </Link>
        }
      />
    </PageContainer>
  );
}
