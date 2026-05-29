import { ShopsPageClient } from "@/components/shops/shops-page-client";
import { PageContainer } from "@/components/common/page-container";
import { getAreasWithSubAreas } from "@/lib/queries/areas";
import { getDistributors } from "@/lib/queries/distributors";
import { getShops } from "@/lib/queries/shops";
import { getStaff } from "@/lib/queries/staff";
import { QueryTimeoutError } from "@/lib/supabase/fetch-with-timeout";

export default async function ShopsPage() {
  let fetchError: string | null = null;
  let shops: Awaited<ReturnType<typeof getShops>> = [];
  let areas: Awaited<ReturnType<typeof getAreasWithSubAreas>> = [];
  let distributors: Awaited<ReturnType<typeof getDistributors>> = [];
  let staff: Awaited<ReturnType<typeof getStaff>> = [];

  try {
    [shops, areas, distributors, staff] = await Promise.all([
      getShops(),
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
          : "Failed to load shops.";
  }

  return (
    <PageContainer size="wide">
      {fetchError ? (
        <p className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {fetchError}
        </p>
      ) : (
        <ShopsPageClient
          shops={shops}
          areas={areas}
          distributors={distributors}
          staff={staff}
        />
      )}
    </PageContainer>
  );
}
