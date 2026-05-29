import { formatDate } from "@/lib/utils";
import type { DistributorHistoryRow } from "@/lib/queries/shops";

type DistributorHistoryListProps = {
  history: DistributorHistoryRow[];
};

export function DistributorHistoryList({ history }: DistributorHistoryListProps) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No distributor history recorded.</p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-border pl-6">
      {history.map((entry) => (
        <li key={entry.id} className="relative">
          <span
            className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full border-2 border-background bg-primary"
            aria-hidden
          />
          <p className="font-medium text-foreground">
            {entry.distributor_name ?? "Unknown distributor"}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            From {formatDate(entry.assigned_at)} to{" "}
            {entry.removed_at ? formatDate(entry.removed_at) : "Current"}
          </p>
        </li>
      ))}
    </ol>
  );
}
