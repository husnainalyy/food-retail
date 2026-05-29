import { AreasPageClient } from "@/components/areas/areas-page-client";
import { PageContainer } from "@/components/common/page-container";
import { getAreasWithSubAreas, type AreaWithSubAreas } from "@/lib/queries/areas";
import { QueryTimeoutError } from "@/lib/supabase/fetch-with-timeout";

export default async function AreasPage() {
  let areas: AreaWithSubAreas[] = [];
  let fetchError: string | null = null;

  try {
    areas = await getAreasWithSubAreas();
  } catch (err) {
    fetchError =
      err instanceof QueryTimeoutError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load areas.";
    areas = [];
  }

  return (
    <PageContainer size="wide">
      {fetchError ? (
        <p className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {fetchError}
        </p>
      ) : (
        <AreasPageClient areas={areas} />
      )}
    </PageContainer>
  );
}
