import { cn } from "@/lib/utils";

type DashboardHeroProps = {
  greeting: string;
  signedInAs?: string;
  className?: string;
};

function formatToday() {
  return new Intl.DateTimeFormat("en-PK", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());
}

export function DashboardHero({ greeting, signedInAs, className }: DashboardHeroProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl px-5 py-6 text-primary-foreground",
        "bg-gradient-to-br from-primary via-[hsl(158_42%_20%)] to-[hsl(162_38%_14%)]",
        "shadow-[0_8px_32px_hsl(158_48%_22%/0.28)]",
        className
      )}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full bg-white/[0.07] blur-2xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-12 left-1/3 size-32 rounded-full bg-accent/20 blur-3xl"
        aria-hidden
      />

      <div className="relative">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground/55">
          {formatToday()}
        </p>
        <h1 className="mt-2 font-display text-[1.75rem] leading-tight tracking-tight sm:text-3xl">
          {greeting}
        </h1>
        <p className="mt-2 max-w-[16rem] text-sm leading-relaxed text-primary-foreground/75">
          {signedInAs
            ? `Signed in as ${signedInAs} · MS Foods field app`
            : "MS Foods — shop & field management"}
        </p>
      </div>
    </div>
  );
}
