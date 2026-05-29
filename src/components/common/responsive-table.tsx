import { cn } from "@/lib/utils";

export type ResponsiveTableColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  mobileLabel?: string;
  className?: string;
};

type ResponsiveTableProps<T> = {
  columns: ResponsiveTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  className?: string;
};

export function ResponsiveTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = "No records yet.",
  className,
}: ResponsiveTableProps<T>) {
  if (rows.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="hidden overflow-x-auto rounded-xl border border-border/70 md:block">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border/70 bg-muted/40">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted-foreground",
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="border-b border-border/50 last:border-b-0"
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-4 py-3 align-top", col.className)}>
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2 md:hidden">
        {rows.map((row) => (
          <div
            key={rowKey(row)}
            className="rounded-xl border border-border/70 bg-card p-4 shadow-soft"
          >
            <dl className="space-y-2.5">
              {columns.map((col) => (
                <div key={col.key} className="flex flex-col gap-0.5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {col.mobileLabel ?? col.header}
                  </dt>
                  <dd className="min-w-0 text-sm text-foreground">{col.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
