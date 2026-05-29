import Link from "next/link";

import { AddSubAreaForm } from "@/components/areas/add-sub-area-form";
import { PageContainer } from "@/components/common/page-container";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getAreas, type AreaRow } from "@/lib/queries/areas";
import { QueryTimeoutError } from "@/lib/supabase/fetch-with-timeout";

type AddSubAreaPageProps = {
  searchParams: { area?: string };
};

export default async function AddSubAreaPage({ searchParams }: AddSubAreaPageProps) {
  let areas: AreaRow[] = [];
  let fetchError: string | null = null;

  try {
    areas = await getAreas();
  } catch (err) {
    fetchError =
      err instanceof QueryTimeoutError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load areas.";
    areas = [];
  }

  const defaultAreaId =
    searchParams.area && areas.some((a) => a.id === searchParams.area)
      ? searchParams.area
      : undefined;

  const parent = defaultAreaId ? areas.find((a) => a.id === defaultAreaId) : null;

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="New sub-zone"
        description={
          parent
            ? `Adding to ${parent.name}`
            : "A finer zone inside a parent territory."
        }
        backHref={parent ? `/areas/${parent.id}` : "/areas"}
        backLabel={parent ? parent.name : "Areas"}
      />

      {fetchError && (
        <p className="mb-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {fetchError}
        </p>
      )}

      {areas.length === 0 && !fetchError ? (
        <EmptyState
          title="No areas yet"
          description="Create a territory before adding sub-zones."
          action={
            <Link href="/areas/add" className={cn(buttonVariants(), "min-h-11")}>
              Create area
            </Link>
          }
        />
      ) : (
        <div className="surface-elevated p-5 sm:p-8">
          <AddSubAreaForm areas={areas} defaultAreaId={defaultAreaId} />
        </div>
      )}
    </PageContainer>
  );
}
