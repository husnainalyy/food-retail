import Link from "next/link";

import { PageContainer } from "@/components/common/page-container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function DistributorNotFound() {
  return (
    <PageContainer size="narrow" className="py-12 text-center">
      <h1 className="font-display text-2xl font-semibold">Distributor not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This distributor may have been deleted.
      </p>
      <Link href="/distributors" className={cn(buttonVariants(), "mt-6 min-h-11")}>
        Back to team
      </Link>
    </PageContainer>
  );
}
