"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ShopFiltersBar } from "@/components/shops/shop-filters";
import { ShopListItem } from "@/components/shops/shop-list-item";
import { buttonVariants } from "@/components/ui/button";
import { ExportPdfButton } from "@/components/common/export-pdf-button";
import { exportAllShopsPdf, prepareShopPhotosForPdf } from "@/lib/pdf";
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

      <div className="surface-elevated mb-4 p-4">
        <ShopFiltersBar
          areas={areas}
          distributors={distributors}
          staff={staff}
          filters={filters}
          onChange={setFilters}
        />
      </div>

      <div className="mb-4 flex justify-end">
        <ExportPdfButton
          disabled={filtered.length === 0}
          loadingLabel="Loading photos…"
          onClick={async () => {
            const photosByShopId = await prepareShopPhotosForPdf(
              filtered.map((s) => s.id)
            );
            await exportAllShopsPdf(
              filtered,
              photosByShopId,
              filtersActive ? "Filtered export — current list only" : undefined
            );
          }}
        />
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
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-soft">
          <div className="hidden border-b border-border/80 bg-muted/30 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:grid sm:grid-cols-[3rem_minmax(0,1.4fr)_minmax(0,1fr)_5rem_6rem_5.5rem] sm:gap-3">
            <span>#</span>
            <span>Shop</span>
            <span>Shopkeeper</span>
            <span>Cat.</span>
            <span>Phone</span>
          </div>
          {filtered.map((shop, index) => (
            <ShopListItem key={shop.id} shop={shop} srNo={index + 1} />
          ))}
        </div>
      )}
    </>
  );
}
