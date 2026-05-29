import { cn } from "@/lib/utils";

type ShortcutSectionProps = {
  title: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
};

export function ShortcutSection({
  title,
  hint,
  children,
  className,
}: ShortcutSectionProps) {
  return (
    <section className={cn("space-y-2.5", className)}>
      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {title}
        </h2>
        {hint && (
          <span className="text-[0.6875rem] text-muted-foreground/80">{hint}</span>
        )}
      </div>
      {children}
    </section>
  );
}
