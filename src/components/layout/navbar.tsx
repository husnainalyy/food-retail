"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, MapPin, Store, Users } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/brand/logo";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/shops", label: "Shops", icon: Store },
  { href: "/areas", label: "Areas", icon: MapPin },
  { href: "/distributors", label: "Team", icon: Users },
] as const;

type NavbarProps = {
  displayName: string;
  email: string;
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function UserIdentity({
  displayName,
  email,
  compact = false,
}: NavbarProps & { compact?: boolean }) {
  return (
    <div className="min-w-0 text-right">
      <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
      {email && !compact ? (
        <p className="hidden truncate text-xs text-muted-foreground sm:block">{email}</p>
      ) : null}
    </div>
  );
}

export function Navbar({ displayName, email }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* Desktop header */}
      <header className="sticky top-0 z-50 hidden border-b border-border/60 bg-card/80 backdrop-blur-xl md:block">
        <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between gap-6 px-6">
          <Link href="/" className="shrink-0 transition-opacity hover:opacity-90">
            <Logo />
          </Link>

          <nav className="flex items-center gap-1 rounded-2xl bg-muted/60 p-1">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200",
                    active
                      ? "nav-pill-active"
                      : "text-muted-foreground hover:bg-card hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <UserIdentity displayName={displayName} email={email} />
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <LogOut className="size-4" aria-hidden />
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-50 flex items-center justify-between gap-3 border-b border-border/60 bg-card/90 px-4 py-3 backdrop-blur-xl md:hidden">
        <Link href="/" className="shrink-0">
          <Logo variant="compact" className="gap-2.5" />
        </Link>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <UserIdentity displayName={displayName} email={email} />
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            aria-label={signingOut ? "Signing out" : "Sign out"}
          >
            <LogOut className="size-5" aria-hidden />
          </button>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
        aria-label="Main navigation"
      >
        <div className="surface-elevated flex items-stretch justify-around gap-0.5 p-1.5 shadow-nav">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[0.625rem] font-semibold uppercase tracking-wide transition-all duration-200",
                  active
                    ? "bg-primary text-primary-foreground shadow-[0_2px_8px_hsl(158_48%_22%/0.3)]"
                    : "text-muted-foreground"
                )}
              >
                <Icon className={cn("size-5", active && "stroke-[2.25]")} aria-hidden />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
