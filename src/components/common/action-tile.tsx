import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type ActionTileVariant = "view" | "create";

const variantStyles: Record<ActionTileVariant, string> = {
  view: "bg-primary/10 text-primary",
  create: "bg-accent/15 text-accent-foreground",
};

type ActionTileProps = {
  href: string;
  title: string;
  icon: LucideIcon;
  variant?: ActionTileVariant;
  className?: string;
};

export function ActionTile({
  href,
  title,
  icon: Icon,
  variant = "view",
  className,
}: ActionTileProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-h-[4.75rem] flex-col items-center justify-center gap-2 rounded-xl border border-border/70 bg-card px-2 py-3 text-center shadow-soft transition-all duration-200",
        "hover:border-primary/25 hover:shadow-[0_4px_12px_hsl(158_48%_22%/0.1)] active:scale-[0.98]",
        className
      )}
    >
      <div
        className={cn(
          "flex size-10 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105",
          variantStyles[variant]
        )}
      >
        <Icon className="size-[1.125rem]" strokeWidth={2} aria-hidden />
      </div>
      <span className="line-clamp-2 text-xs font-semibold leading-tight text-foreground">
        {title}
      </span>
    </Link>
  );
}
