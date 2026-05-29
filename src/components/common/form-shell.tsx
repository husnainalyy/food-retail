"use client";

import type { FormEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";

type FormShellProps = {
  loading?: boolean;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  className?: string;
};

/** Disables every control in the form while `loading` is true (prevents double submit). */
export function FormShell({
  loading = false,
  onSubmit,
  children,
  className,
}: FormShellProps) {
  return (
    <form
      onSubmit={onSubmit}
      className={cn("space-y-5", className)}
      aria-busy={loading || undefined}
    >
      <fieldset
        disabled={loading}
        className="m-0 min-w-0 space-y-5 border-0 p-0 disabled:opacity-70"
      >
        {children}
      </fieldset>
    </form>
  );
}
