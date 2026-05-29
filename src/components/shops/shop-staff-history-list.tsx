import { StaffRoleBadge } from "@/components/common/staff-role-badge";
import { cn, formatDate } from "@/lib/utils";
import type { ShopStaffHistoryRow } from "@/lib/queries/shops";
import type { StaffRole } from "@/types/database";

type ShopStaffHistoryListProps = {
  history: ShopStaffHistoryRow[];
};

export function ShopStaffHistoryList({ history }: ShopStaffHistoryListProps) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No OB or salesman changes recorded for this shop yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-border pl-6">
      {history.map((entry) => (
        <li key={entry.id} className="relative">
          <span
            className={cn(
              "absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full border-2 border-background",
              entry.event === "assigned" ? "bg-emerald-600" : "bg-muted-foreground"
            )}
            aria-hidden
          />
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-foreground">{entry.staff_name}</p>
            <StaffRoleBadge role={entry.staff_role as StaffRole} />
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              {entry.event === "assigned" ? "Added" : "Removed"}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {formatDate(entry.recorded_at)}
          </p>
        </li>
      ))}
    </ol>
  );
}
