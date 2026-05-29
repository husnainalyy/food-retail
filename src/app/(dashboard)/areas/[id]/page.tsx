import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Plus } from "lucide-react";

import { AreaDetailClient } from "@/components/areas/area-detail-client";
import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { buttonVariants } from "@/components/ui/button";
import { getAreaById } from "@/lib/queries/areas";
import { QueryTimeoutError } from "@/lib/supabase/fetch-with-timeout";
import { cn } from "@/lib/utils";

type AreaDetailPageProps = {
  params: { id: string };
};

export default async function AreaDetailPage({ params }: AreaDetailPageProps) {
  let area;
  let fetchError: string | null = null;

  try {
    area = await getAreaById(params.id);
  } catch (err) {
    fetchError =
      err instanceof QueryTimeoutError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load this area.";
  }

  if (!fetchError && !area) {
    notFound();
  }

  if (fetchError || !area) {
    return (
      <PageContainer size="wide">
        <PageHeader title="Area" backHref="/areas" backLabel="All areas" />
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-sm text-destructive">
          <p className="font-medium">{fetchError}</p>
          <p className="mt-2 text-destructive/80">
            If you recently added new columns, run{" "}
            <code className="rounded bg-destructive/10 px-1">area-extensions.sql</code> in Supabase,
            then refresh.
          </p>
          <Link href="/areas" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4 inline-flex min-h-10")}>
            Back to areas
          </Link>
        </div>
      </PageContainer>
    );
  }

  const location = [area.city, area.region].filter(Boolean).join(" · ");

  return (
    <PageContainer size="wide">
      <PageHeader
        title={area.name}
        description={location || "Territory overview"}
        backHref="/areas"
        backLabel="All areas"
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/areas/${area.id}/edit`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "min-h-11 gap-1.5")}
            >
              <Pencil className="size-4" aria-hidden />
              Edit area
            </Link>
            <Link
              href={`/areas/sub-areas/add?area=${area.id}`}
              className={cn(buttonVariants({ size: "sm" }), "min-h-11 gap-1.5")}
            >
              <Plus className="size-4" aria-hidden />
              Sub-zone
            </Link>
          </div>
        }
      />
      <AreaDetailClient area={area} />
    </PageContainer>
  );
}
