"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Store } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ShopFiltersBar } from "@/components/shops/shop-filters";
import { ShopsTable } from "@/components/shops/shops-table";
import { buttonVariants } from "@/components/ui/button";
import { ExportPdfButton } from "@/components/common/export-pdf-button";
import { runAllShopsPdfExport } from "@/lib/pdf/client-exports";
import { hasActiveShopFilters } from "@/lib/shops/filter-shops";
import {
  emptyShopFilters,
  filterShops,
  type ShopFilters,
} from "@/lib/shops/filter-shops";
import type { AreaWithSubAreas } from "@/lib/queries/areas";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { ShopListItem as ShopType } from "@/lib/queries/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { cn } from "@/lib/utils";

type ShopsPageClientProps = {
  shops: ShopType[];
  areas: AreaWithSubAreas[];
  distributors: DistributorRow[];
  staff: StaffWithDistributor[];
};

export function ShopsPageClient({
  shops,
  areas,
  distributors,
  staff,
}: ShopsPageClientProps) {
  const [filters, setFilters] = useState<ShopFilters>(emptyShopFilters);

  const filtered = useMemo(() => filterShops(shops, filters), [shops, filters]);
  const filtersActive = hasActiveShopFilters(filters);

  return (
    <>
      <PageHeader
        eyebrow="Network"
        title="Shops"
        description={`${filtered.length} of ${shops.length} shops`}
        action={
          <Link
            href="/shops/add"
            className={cn(buttonVariants({ size: "sm" }), "min-h-11 gap-1.5")}
          >
            <Plus className="size-4" aria-hidden />
            Add shop
          </Link>
        }
      />

      <div className="surface-elevated mb-4 space-y-4 p-4 sm:p-5">
        <ShopFiltersBar
          areas={areas}
          distributors={distributors}
          staff={staff}
          filters={filters}
          onChange={setFilters}
        />

        <div className="flex flex-col gap-3 border-t border-border/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Store className="size-4 shrink-0 text-primary" aria-hidden />
            {filtered.length === shops.length
              ? `Showing all ${shops.length} shops`
              : `Showing ${filtered.length} matching shops`}
            {filtersActive ? " · filters active" : ""}
          </p>
          <ExportPdfButton
            disabled={filtered.length === 0}
            loadingLabel="Loading photos…"
            className="w-full sm:w-auto"
            onClick={async () => {
              await runAllShopsPdfExport(
                filtered,
                filtersActive ? "Filtered export — current list only" : undefined
              );
            }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={shops.length === 0 ? "No shops yet" : "No shops match filters"}
          description={
            shops.length === 0
              ? "Add your first shop from the field."
              : "Try adjusting your filters."
          }
          action={
            shops.length === 0 ? (
              <Link href="/shops/add" className={cn(buttonVariants(), "min-h-11")}>
                Add shop
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ShopsTable shops={filtered} />
      )}
    </>
  );
}
