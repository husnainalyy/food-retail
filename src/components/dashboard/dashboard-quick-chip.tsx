import Link from "next/link";
import { Plus, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type DashboardQuickChipProps = {
  href: string;
  label: string;
  icon?: LucideIcon;
  className?: string;
};

export function DashboardQuickChip({
  href,
  label,
  icon: Icon,
  className,
}: DashboardQuickChipProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-h-[5.25rem] w-full flex-col items-center justify-center gap-2.5 rounded-2xl",
        "border border-border/70 bg-card px-3 py-4 text-center",
        "shadow-soft transition-all duration-200",
        "hover:border-accent/35 hover:shadow-[0_4px_16px_hsl(38_82%_52%/0.12)] active:scale-[0.98]",
        className
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-[0_2px_10px_hsl(38_82%_52%/0.35)] transition-transform group-hover:scale-105">
        {Icon ? (
          <Icon className="size-[1.125rem]" strokeWidth={2.25} aria-hidden />
        ) : (
          <Plus className="size-[1.125rem]" strokeWidth={2.25} aria-hidden />
        )}
      </span>
      <span className="text-sm font-semibold leading-tight text-foreground">
        {label}
      </span>
    </Link>
  );
}
