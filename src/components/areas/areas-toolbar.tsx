"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { SelectField } from "@/components/common/select-field";
import {
  countActiveAreaFilters,
  emptyAreaFilters,
  type AreaFilters,
} from "@/lib/areas/filter-areas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "name-asc", label: "A → Z" },
  { value: "name-desc", label: "Z → A" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "sub-desc", label: "Most sub-zones" },
  { value: "sub-asc", label: "Fewest sub-zones" },
];

const SUB_OPTIONS = [
  { value: "all", label: "All areas" },
  { value: "with-sub", label: "With sub-zones" },
  { value: "no-sub", label: "No sub-zones" },
];

const ALL = { value: "__all__", label: "All" };

type AreasToolbarProps = {
  filters: AreaFilters;
  onChange: (filters: AreaFilters) => void;
  cities: string[];
  regions: string[];
  resultCount: number;
};

export function AreasToolbar({
  filters,
  onChange,
  cities,
  regions,
  resultCount,
}: AreasToolbarProps) {
  const [showFilters, setShowFilters] = useState(false);
  const activeCount = countActiveAreaFilters(filters);

  function patch(p: Partial<AreaFilters>) {
    onChange({ ...filters, ...p });
  }

  function parseSelect(value: string | null) {
    return value && value !== "__all__" ? value : null;
  }

  const cityOptions = [ALL, ...cities.map((c) => ({ value: c, label: c }))];
  const regionOptions = [ALL, ...regions.map((r) => ({ value: r, label: r }))];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            placeholder="Search territories, codes, cities…"
            value={filters.search}
            onChange={(e) => patch({ search: e.target.value })}
            className="input-premium h-12 rounded-2xl pl-10 pr-10 text-[0.9375rem]"
            aria-label="Search areas"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => patch({ search: "" })}
              className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant={showFilters || activeCount > 0 ? "secondary" : "outline"}
            className="h-12 gap-2 rounded-2xl px-4"
            onClick={() => setShowFilters((v) => !v)}
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Filters
            {activeCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[0.625rem] font-bold text-primary-foreground">
                {activeCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{resultCount}</span>{" "}
        {resultCount === 1 ? "territory" : "territories"}
      </p>

      {showFilters && (
        <div
          className={cn(
            "grid gap-4 rounded-2xl border border-border/60 bg-card/90 p-4 backdrop-blur-sm",
            "sm:grid-cols-2 lg:grid-cols-4"
          )}
        >
          <SelectField
            id="toolbar-sort"
            label="Sort"
            value={filters.sort}
            onValueChange={(v) => patch({ sort: (v ?? "name-asc") as AreaFilters["sort"] })}
            options={SORT_OPTIONS}
          />
          <SelectField
            id="toolbar-sub"
            label="Sub-zones"
            value={filters.subAreaFilter}
            onValueChange={(v) =>
              patch({ subAreaFilter: (v ?? "all") as AreaFilters["subAreaFilter"] })
            }
            options={SUB_OPTIONS}
          />
          {cities.length > 0 && (
            <SelectField
              id="toolbar-city"
              label="City"
              value={filters.city ?? "__all__"}
              onValueChange={(v) => patch({ city: parseSelect(v) })}
              options={cityOptions}
            />
          )}
          {regions.length > 0 && (
            <SelectField
              id="toolbar-region"
              label="Region"
              value={filters.region ?? "__all__"}
              onValueChange={(v) => patch({ region: parseSelect(v) })}
              options={regionOptions}
            />
          )}
          {activeCount > 0 && (
            <div className="flex items-end sm:col-span-2 lg:col-span-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="gap-1.5 text-muted-foreground"
                onClick={() => onChange(emptyAreaFilters)}
              >
                <X className="size-3.5" />
                Reset filters
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
