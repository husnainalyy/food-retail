"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, UserPlus } from "lucide-react";

import {
  DistributorListItem,
  StaffListItem,
} from "@/components/distributors";
import { TeamFiltersPanel } from "@/components/distributors/team-filters-panel";
import { ExportPdfMenu } from "@/components/common/export-pdf-menu";
import { EmptyState } from "@/components/common/empty-state";
import {
  exportAllDistributorsPdf,
  exportAllStaffPdf,
  exportOrderBookersPdf,
  exportSalesmenPdf,
} from "@/lib/pdf";
import { isOrderBookerRole, isSalesmanRole } from "@/lib/staff-utils";
import { PageHeader } from "@/components/common/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  emptyTeamFilters,
  filterDistributors,
  filterStaff,
  getUniqueCities,
  hasActiveTeamFilters,
  type TeamFilters,
} from "@/lib/team/filter-team";
import { countStaffForDistributor } from "@/lib/staff-utils";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { cn } from "@/lib/utils";

type TeamPageClientProps = {
  distributors: DistributorRow[];
  staff: StaffWithDistributor[];
  photoUrls: Record<string, string>;
};

export function TeamPageClient({
  distributors,
  staff,
  photoUrls,
}: TeamPageClientProps) {
  const [filters, setFilters] = useState<TeamFilters>(emptyTeamFilters);

  const cities = useMemo(
    () => getUniqueCities(distributors, staff),
    [distributors, staff]
  );

  const filteredDistributors = useMemo(
    () => filterDistributors(distributors, staff, filters),
    [distributors, staff, filters]
  );

  const filteredStaff = useMemo(
    () => filterStaff(staff, filters),
    [staff, filters]
  );

  const showDistributors = filters.view === "all" || filters.view === "distributors";
  const showStaff = filters.view === "all" || filters.view === "staff";
  const filtersActive = hasActiveTeamFilters(filters);

  const description = filtersActive
    ? `${filteredDistributors.length} distributors · ${filteredStaff.length} staff (filtered)`
    : `${distributors.length} distributors · ${staff.length} staff`;

  return (
    <>
      <PageHeader
        eyebrow="Distribution"
        title="Team"
        description={description}
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <ExportPdfMenu
              items={[
                {
                  id: "all-staff",
                  label: "All staff",
                  description: `${staff.length} members`,
                  onSelect: () =>
                    exportAllStaffPdf(
                      filteredStaff,
                      filtersActive ? "Filtered team export" : undefined
                    ),
                },
                {
                  id: "obs",
                  label: "Order bookers",
                  description: `${staff.filter((s) => isOrderBookerRole(s.role)).length} OB`,
                  onSelect: () => exportOrderBookersPdf(filteredStaff),
                },
                {
                  id: "sms",
                  label: "Salesmen",
                  description: `${staff.filter((s) => isSalesmanRole(s.role)).length} SM`,
                  onSelect: () => exportSalesmenPdf(filteredStaff),
                },
                {
                  id: "distributors",
                  label: "All distributors",
                  description: `${distributors.length} partners`,
                  onSelect: () =>
                    exportAllDistributorsPdf(
                      filteredDistributors,
                      staff,
                      filtersActive ? "Filtered export" : undefined
                    ),
                },
              ]}
            />
            <Link
              href="/staff/add"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "min-h-11 gap-1.5")}
            >
              <UserPlus className="size-4" aria-hidden />
              Staff
            </Link>
            <Link
              href="/distributors/add"
              className={cn(buttonVariants({ size: "sm" }), "min-h-11 gap-1.5")}
            >
              <Plus className="size-4" aria-hidden />
              Distributor
            </Link>
          </div>
        }
      />

      <div className="mb-6">
        <TeamFiltersPanel
          filters={filters}
          onChange={setFilters}
          distributors={distributors}
          cities={cities}
        />
      </div>

      <div className="space-y-8">
        {showDistributors && (
          <section className="space-y-2.5">
            <h2 className="flex items-baseline justify-between gap-2 px-1">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Distributors
              </span>
              <span className="text-xs text-muted-foreground">
                {filteredDistributors.length}
                {filtersActive && distributors.length !== filteredDistributors.length
                  ? ` / ${distributors.length}`
                  : ""}
              </span>
            </h2>
            {filteredDistributors.length === 0 ? (
              <EmptyState
                title={
                  distributors.length === 0
                    ? "No distributors"
                    : "No distributors match"
                }
                description={
                  distributors.length === 0
                    ? "Add your first distributor."
                    : "Try different search or filters."
                }
              />
            ) : (
              <div className="space-y-2">
                {filteredDistributors.map((d) => (
                  <DistributorListItem
                    key={d.id}
                    distributor={d}
                    photoUrl={d.photo_path ? photoUrls[d.photo_path] ?? null : null}
                    staffCount={countStaffForDistributor(staff, d.id)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {showStaff && (
          <section className="space-y-2.5">
            <h2 className="flex items-baseline justify-between gap-2 px-1">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Staff
              </span>
              <span className="text-xs text-muted-foreground">
                {filteredStaff.length}
                {filtersActive && staff.length !== filteredStaff.length
                  ? ` / ${staff.length}`
                  : ""}
              </span>
            </h2>
            {filteredStaff.length === 0 ? (
              <EmptyState
                title={staff.length === 0 ? "No staff" : "No staff match"}
                description={
                  staff.length === 0
                    ? "Add order bookers and salesmen."
                    : "Try different search or filters."
                }
              />
            ) : (
              <div className="space-y-2">
                {filteredStaff.map((member) => (
                  <StaffListItem
                    key={member.id}
                    member={member}
                    photoUrl={
                      member.photo_path ? photoUrls[member.photo_path] ?? null : null
                    }
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}
