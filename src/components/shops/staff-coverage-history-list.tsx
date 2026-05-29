import { StaffRoleBadge } from "@/components/common/staff-role-badge";
import { formatDate } from "@/lib/utils";
import type { StaffDistributorHistoryRow } from "@/lib/queries/staff";
import type { StaffRole } from "@/types/database";

type StaffCoverageHistoryListProps = {
  history: StaffDistributorHistoryRow[];
};

export function StaffCoverageHistoryList({ history }: StaffCoverageHistoryListProps) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No team assignment changes recorded for this distributor yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-border pl-6">
      {history.map((entry) => (
        <li key={entry.id} className="relative">
          <span
            className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full border-2 border-background bg-emerald-600"
            aria-hidden
          />
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-foreground">{entry.staff_name}</p>
            <StaffRoleBadge role={entry.staff_role as StaffRole} />
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {entry.distributor_name ?? "Unknown distributor"} ·{" "}
            {formatDate(entry.assigned_at)} →{" "}
            {entry.removed_at ? formatDate(entry.removed_at) : "Current"}
          </p>
        </li>
      ))}
    </ol>
  );
}
