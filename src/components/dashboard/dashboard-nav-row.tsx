import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type DashboardNavRowProps = {
  href: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  iconClassName?: string;
  className?: string;
};

export function DashboardNavRow({
  href,
  title,
  subtitle,
  icon: Icon,
  iconClassName,
  className,
}: DashboardNavRowProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-h-[4.25rem] items-center gap-4 rounded-2xl bg-card px-4 py-3.5",
        "border border-border/60 shadow-soft",
        "transition-all duration-200 active:scale-[0.99]",
        "hover:border-primary/20 hover:shadow-[0_4px_16px_hsl(158_48%_22%/0.08)]",
        className
      )}
    >
      <div
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-xl",
          iconClassName ?? "bg-primary/10 text-primary"
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <ChevronRight
        className="size-5 shrink-0 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary"
        aria-hidden
      />
    </Link>
  );
}
