import { AddShopForm } from "@/components/shops/add-shop-form";
import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { getAreasWithSubAreas } from "@/lib/queries/areas";
import { getDistributors } from "@/lib/queries/distributors";
import { getStaff } from "@/lib/queries/staff";
import { QueryTimeoutError } from "@/lib/supabase/fetch-with-timeout";

export default async function AddShopPage() {
  let areas: Awaited<ReturnType<typeof getAreasWithSubAreas>> = [];
  let distributors: Awaited<ReturnType<typeof getDistributors>> = [];
  let staff: Awaited<ReturnType<typeof getStaff>> = [];
  let fetchError: string | null = null;

  try {
    [areas, distributors, staff] = await Promise.all([
      getAreasWithSubAreas(),
      getDistributors(),
      getStaff(),
    ]);
  } catch (err) {
    fetchError =
      err instanceof QueryTimeoutError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load form data.";
  }

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Add shop"
        description="All fields are optional — record what you know from the visit."
        backHref="/shops"
        backLabel="Shops"
      />

      {fetchError ? (
        <p className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {fetchError}
        </p>
      ) : (
        <div className="surface-elevated min-w-0 overflow-hidden p-5 sm:p-6">
          <AddShopForm areas={areas} distributors={distributors} staff={staff} />
        </div>
      )}
    </PageContainer>
  );
}
