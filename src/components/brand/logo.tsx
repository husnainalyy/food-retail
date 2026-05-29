import { cn } from "@/lib/utils";

type LogoProps = {
  variant?: "default" | "light" | "compact";
  className?: string;
};

export function Logo({ variant = "default", className }: LogoProps) {
  const isLight = variant === "light";
  const isCompact = variant === "compact";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl",
          isCompact ? "size-9" : "size-11",
          isLight
            ? "bg-white/10 ring-1 ring-white/20"
            : "bg-primary shadow-[0_4px_14px_hsl(158_48%_22%/0.35)]"
        )}
        aria-hidden
      >
        <span
          className={cn(
            "font-display text-lg font-normal leading-none",
            isLight ? "text-white" : "text-primary-foreground"
          )}
        >
          MS
        </span>
        <div
          className={cn(
            "absolute -bottom-1 -right-1 size-3 rounded-full",
            isLight ? "bg-accent" : "bg-accent shadow-sm"
          )}
        />
      </div>
      {!isCompact && (
        <div className="min-w-0">
          <p
            className={cn(
              "font-display text-xl leading-none tracking-tight",
              isLight ? "text-white" : "text-foreground"
            )}
          >
            MS Foods
          </p>
          {!isLight && (
            <p className="mt-1 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Shop Management
            </p>
          )}
        </div>
      )}
    </div>
  );
}
