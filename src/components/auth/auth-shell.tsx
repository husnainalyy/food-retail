import { Logo } from "@/components/brand/logo";

type AuthShellProps = {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel — desktop */}
      <aside className="auth-panel-gradient auth-grid-pattern relative hidden w-[44%] max-w-xl flex-col justify-between overflow-hidden p-10 lg:p-14 md:flex">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,hsl(38_82%_52%/0.12),transparent_55%)]" />
        <div className="relative animate-fade-in">
          <Logo variant="light" />
        </div>
        <div className="relative space-y-6 animate-fade-up">
          <blockquote className="max-w-sm">
            <p className="font-display text-3xl leading-[1.15] tracking-tight text-white lg:text-4xl">
              Every shop on the map. Every route in control.
            </p>
            <footer className="mt-4 text-sm text-white/60">
              Field operations for MS Foods Pakistan
            </footer>
          </blockquote>
          <div className="flex gap-6 text-xs font-medium uppercase tracking-widest text-white/40">
            <span>Shops</span>
            <span>Areas</span>
            <span>Distributors</span>
          </div>
        </div>
        <p className="relative text-xs text-white/35">
          © {new Date().getFullYear()} MS Foods
        </p>
      </aside>

      {/* Form panel */}
      <div className="mesh-background flex flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
          <div className="mx-auto w-full max-w-[400px] animate-fade-up">
            <div className="mb-8 md:hidden">
              <Logo />
            </div>

            <div className="mb-8 space-y-2">
              <h1 className="text-display text-3xl font-normal">{title}</h1>
              <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>

            <div className="surface-elevated p-6 sm:p-8">{children}</div>

            {footer && <div className="mt-6 text-center">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
