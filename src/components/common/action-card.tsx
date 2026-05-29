import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type ActionCardVariant = "view" | "create";

const variantStyles: Record<
  ActionCardVariant,
  { icon: string; ring: string; accent: string }
> = {
  view: {
    icon: "bg-primary/10 text-primary",
    ring: "group-hover:ring-primary/20",
    accent: "text-primary",
  },
  create: {
    icon: "bg-accent/15 text-accent-foreground",
    ring: "group-hover:ring-accent/30",
    accent: "text-accent-foreground",
  },
};

type ActionCardProps = {
  href: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  variant?: ActionCardVariant;
  className?: string;
};

export function ActionCard({
  href,
  title,
  description,
  icon: Icon,
  variant = "view",
  className,
}: ActionCardProps) {
  const styles = variantStyles[variant];

  return (
    <Link
      href={href}
      className={cn(
        "group relative flex min-h-[5.5rem] overflow-hidden rounded-2xl border border-border/70 bg-card p-4 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 active:shadow-soft",
        "ring-1 ring-transparent",
        styles.ring,
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        {Icon && (
          <div
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105",
              styles.icon
            )}
          >
            <Icon className="size-5" strokeWidth={1.75} aria-hidden />
          </div>
        )}
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="font-semibold leading-snug text-foreground">{title}</p>
          {description && (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      <ArrowUpRight
        className={cn(
          "size-4 shrink-0 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100",
          styles.accent
        )}
        aria-hidden
      />
    </Link>
  );
}
