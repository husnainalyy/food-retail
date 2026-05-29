"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { SelectField } from "@/components/common/select-field";
import { STAFF_ROLES } from "@/lib/constants";
import {
  countActiveTeamFilters,
  emptyTeamFilters,
  UNASSIGNED_DISTRIBUTOR,
  type TeamFilters,
} from "@/lib/team/filter-team";
import type { DistributorRow } from "@/lib/queries/distributors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ALL = { value: "__all__", label: "All" };

const VIEW_OPTIONS = [
  { value: "all", label: "Distributors & staff" },
  { value: "distributors", label: "Distributors only" },
  { value: "staff", label: "Staff only" },
];

const SORT_OPTIONS = [
  { value: "name-asc", label: "Name A → Z" },
  { value: "name-desc", label: "Name Z → A" },
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "staff-desc", label: "Most staff" },
  { value: "staff-asc", label: "Fewest staff" },
];

const STAFF_LINK_OPTIONS = [
  { value: "all", label: "Any staff count" },
  { value: "with-staff", label: "Has staff" },
  { value: "no-staff", label: "No staff" },
];

type TeamFiltersPanelProps = {
  filters: TeamFilters;
  onChange: (filters: TeamFilters) => void;
  distributors: DistributorRow[];
  cities: string[];
};

function FilterSection({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
        {title}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </div>
  );
}

export function TeamFiltersPanel({
  filters,
  onChange,
  distributors,
  cities,
}: TeamFiltersPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const activeCount = countActiveTeamFilters(filters);
  const showStaffFilters = filters.view !== "distributors";
  const showDistributorStaffLink = filters.view !== "staff";

  function patch(p: Partial<TeamFilters>) {
    onChange({ ...filters, ...p });
  }

  function parseSelect(value: string | null) {
    return value && value !== "__all__" ? value : null;
  }

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-border/70 bg-card shadow-soft",
        "ring-1 ring-black/[0.03]"
      )}
      aria-label="Search and filters"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border/60 bg-gradient-to-r from-muted/50 via-card to-muted/30 px-4 py-3 sm:px-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <SlidersHorizontal className="size-[1.125rem]" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Search & filters</p>
          <p className="text-xs text-muted-foreground">
            {expanded
              ? "Narrow the team list below"
              : activeCount > 0
                ? `${activeCount} filter${activeCount === 1 ? "" : "s"} active`
                : "Panel hidden — search still works"}
          </p>
        </div>
        {activeCount > 0 && (
          <span className="hidden shrink-0 rounded-full bg-primary/12 px-2.5 py-1 text-xs font-semibold text-primary sm:inline">
            {activeCount} active
          </span>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setExpanded((v) => !v)}
          className="min-h-10 shrink-0 gap-1.5 border-border/80 bg-card px-3 font-medium"
          aria-expanded={expanded}
          aria-controls="team-filters-body"
        >
          {expanded ? (
            <>
              <span className="hidden sm:inline">Hide</span>
              <ChevronUp className="size-4" aria-hidden />
            </>
          ) : (
            <>
              <span className="hidden sm:inline">Show</span>
              <ChevronDown className="size-4" aria-hidden />
            </>
          )}
        </Button>
      </div>

      {/* Search — always visible */}
      <div className="border-b border-border/50 bg-muted/20 px-4 py-4 sm:px-5">
        <label htmlFor="team-search" className="sr-only">
          Search team
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-[1.125rem] -translate-y-1/2 text-primary/70"
            aria-hidden
          />
          <Input
            id="team-search"
            type="search"
            placeholder="Search name, phone, email, city…"
            value={filters.search}
            onChange={(e) => patch({ search: e.target.value })}
            className={cn(
              "input-premium min-h-12 rounded-xl border-border/80 bg-card pl-11 pr-11",
              "shadow-[inset_0_1px_2px_hsl(158_20%_20%/0.04)]",
              "focus-visible:border-primary/40 focus-visible:ring-primary/20"
            )}
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => patch({ search: "" })}
              className="absolute right-2 top-1/2 flex min-h-9 min-w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : (
            <Filter
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/40"
              aria-hidden
            />
          )}
        </div>
        {!expanded && activeCount > 0 && (
          <p className="mt-2 text-center text-xs text-muted-foreground sm:text-left">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="font-medium text-primary hover:underline"
            >
              Show filters
            </button>{" "}
            to adjust sort & role
          </p>
        )}
      </div>

      {/* Collapsible filters */}
      <div
        id="team-filters-body"
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out",
          expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-5 px-4 py-4 sm:px-5 sm:py-5">
            <FilterSection title="View & sort">
              <SelectField
                id="team-view"
                label="Show"
                value={filters.view}
                onValueChange={(v) => patch({ view: (v as TeamFilters["view"]) ?? "all" })}
                options={VIEW_OPTIONS}
                triggerClassName="w-full"
              />
              <SelectField
                id="team-sort"
                label="Sort"
                value={filters.sort}
                onValueChange={(v) => patch({ sort: (v as TeamFilters["sort"]) ?? "name-asc" })}
                options={SORT_OPTIONS}
                triggerClassName="w-full"
              />
              <SelectField
                id="team-city"
                label="City"
                placeholder="All cities"
                value={filters.city ?? "__all__"}
                onValueChange={(v) => patch({ city: parseSelect(v) })}
                options={[ALL, ...cities.map((c) => ({ value: c, label: c }))]}
                triggerClassName="w-full"
              />
              {showDistributorStaffLink ? (
                <SelectField
                  id="team-staff-link"
                  label="Distributor staff"
                  value={filters.staffLink}
                  onValueChange={(v) =>
                    patch({ staffLink: (v as TeamFilters["staffLink"]) ?? "all" })
                  }
                  options={STAFF_LINK_OPTIONS}
                  triggerClassName="w-full"
                />
              ) : (
                <div className="hidden lg:block" aria-hidden />
              )}
            </FilterSection>

            {showStaffFilters && (
              <FilterSection title="Staff filters">
                <SelectField
                  id="team-role"
                  label="Role"
                  placeholder="All roles"
                  value={filters.staffRole ?? "__all__"}
                  onValueChange={(v) =>
                    patch({
                      staffRole:
                        v && v !== "__all__" ? (v as TeamFilters["staffRole"]) : null,
                    })
                  }
                  options={[
                    ALL,
                    ...STAFF_ROLES.map((r) => ({ value: r.value, label: r.label })),
                  ]}
                  triggerClassName="w-full"
                />
                <SelectField
                  id="team-distributor"
                  label="Distributor"
                  placeholder="All"
                  value={filters.distributorId ?? "__all__"}
                  onValueChange={(v) => patch({ distributorId: parseSelect(v) })}
                  options={[
                    ALL,
                    { value: UNASSIGNED_DISTRIBUTOR, label: "No distributor" },
                    ...distributors.map((d) => ({ value: d.id, label: d.name })),
                  ]}
                  triggerClassName="w-full"
                />
              </FilterSection>
            )}

            {activeCount > 0 && (
              <div className="flex flex-col gap-2 border-t border-border/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  {activeCount} filter{activeCount === 1 ? "" : "s"} applied
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-10 gap-1.5"
                  onClick={() => onChange(emptyTeamFilters)}
                >
                  <X className="size-3.5" aria-hidden />
                  Clear all
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
