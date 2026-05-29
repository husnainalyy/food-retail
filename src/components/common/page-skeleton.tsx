import { cn } from "@/lib/utils";

type PageSkeletonProps = {
  rows?: number;
  showHeader?: boolean;
  className?: string;
};

export function PageSkeleton({
  rows = 4,
  showHeader = true,
  className,
}: PageSkeletonProps) {
  return (
    <div className={cn("animate-pulse space-y-6", className)}>
      {showHeader && (
        <div className="space-y-3">
          <div className="h-3 w-20 rounded-md bg-muted" />
          <div className="h-8 w-48 rounded-lg bg-muted" />
          <div className="h-4 w-full max-w-sm rounded-md bg-muted/80" />
        </div>
      )}
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex min-h-[4.25rem] items-center gap-4 rounded-2xl border border-border/40 bg-card px-4 py-3.5"
          >
            <div className="size-12 shrink-0 rounded-xl bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 rounded-md bg-muted" />
              <div className="h-3 w-1/2 rounded-md bg-muted/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
