"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { AreaCard } from "@/components/areas/area-card";
import { AreasStatsStrip } from "@/components/areas/areas-stats-strip";
import { AreasToolbar } from "@/components/areas/areas-toolbar";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  emptyAreaFilters,
  filterAreas,
  getUniqueAreaCities,
  getUniqueAreaRegions,
  type AreaFilters,
} from "@/lib/areas/filter-areas";
import type { AreaWithSubAreas } from "@/lib/queries/areas";
import { cn } from "@/lib/utils";

type AreasPageClientProps = {
  areas: AreaWithSubAreas[];
};

export function AreasPageClient({ areas }: AreasPageClientProps) {
  const [filters, setFilters] = useState<AreaFilters>(emptyAreaFilters);

  const cities = useMemo(() => getUniqueAreaCities(areas), [areas]);
  const regions = useMemo(() => getUniqueAreaRegions(areas), [areas]);
  const filtered = useMemo(() => filterAreas(areas, filters), [areas, filters]);

  const totalSubs = areas.reduce((n, a) => n + a.sub_areas.length, 0);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Geography"
        title="Territories"
        description="Organize shops by city, area, and sub-zone. Tap a card to view details."
        action={
          <Link
            href="/areas/add"
            className={cn(buttonVariants({ size: "sm" }), "min-h-11 gap-1.5 shadow-md")}
          >
            <Plus className="size-4" aria-hidden />
            New area
          </Link>
        }
      />

      {areas.length > 0 && (
        <>
          <AreasStatsStrip
            areaCount={areas.length}
            subAreaCount={totalSubs}
            cityCount={cities.length}
          />
          <AreasToolbar
            filters={filters}
            onChange={setFilters}
            cities={cities}
            regions={regions}
            resultCount={filtered.length}
          />
        </>
      )}

      {areas.length === 0 ? (
        <EmptyState
          title="No territories yet"
          description="Create your first area to group shops by geography — then add sub-zones for finer coverage."
          action={
            <Link href="/areas/add" className={cn(buttonVariants({ size: "sm" }), "min-h-11")}>
              Create first area
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matches"
          description="Try another search term or reset your filters."
          action={
            <button
              type="button"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "min-h-11")}
              onClick={() => setFilters(emptyAreaFilters)}
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((area) => (
            <AreaCard key={area.id} area={area} />
          ))}
        </div>
      )}
    </div>
  );
}
