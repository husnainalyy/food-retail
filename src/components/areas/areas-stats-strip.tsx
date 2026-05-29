import { Building2, Layers, MapPinned } from "lucide-react";

import { cn } from "@/lib/utils";

type AreasStatsStripProps = {
  areaCount: number;
  subAreaCount: number;
  cityCount: number;
  className?: string;
};

const statVariants = {
  sky: {
    blob: "bg-sky-500",
    iconWrap: "bg-sky-500/12 text-sky-700",
  },
  green: {
    blob: "bg-primary",
    iconWrap: "bg-primary/12 text-primary",
  },
  amber: {
    blob: "bg-amber-500",
    iconWrap: "bg-amber-500/12 text-amber-800",
  },
} as const;

function StatCard({
  label,
  value,
  icon: Icon,
  variant,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  variant: keyof typeof statVariants;
}) {
  const v = statVariants[variant];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card p-4 shadow-[0_1px_2px_hsl(162_32%_11%/0.04),0_6px_20px_hsl(162_32%_11%/0.05)]">
      <div
        className={cn(
          "pointer-events-none absolute -right-3 -top-3 size-20 rounded-full opacity-[0.12] blur-2xl",
          v.blob
        )}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </p>
          <p className="text-display mt-1 text-3xl font-normal tabular-nums text-foreground">
            {value}
          </p>
        </div>
        <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", v.iconWrap)}>
          <Icon className="size-5" aria-hidden />
        </div>
      </div>
    </div>
  );
}

export function AreasStatsStrip({
  areaCount,
  subAreaCount,
  cityCount,
  className,
}: AreasStatsStripProps) {
  return (
    <div
      className={cn(
        "grid gap-3 sm:grid-cols-3",
        className
      )}
    >
      <StatCard label="Territories" value={areaCount} icon={MapPinned} variant="sky" />
      <StatCard label="Sub zones" value={subAreaCount} icon={Layers} variant="green" />
      <StatCard label="Cities" value={cityCount} icon={Building2} variant="amber" />
    </div>
  );
}
