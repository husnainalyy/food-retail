"use client";

import Link from "next/link";
import { useEffect } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AreaDetailErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function AreaDetailError({ error, reset }: AreaDetailErrorProps) {
  useEffect(() => {
    console.error("[areas/[id]]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-destructive">
        Could not load area
      </p>
      <h1 className="text-display mt-2 text-2xl font-normal text-foreground">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {error.message || "An unexpected error occurred."}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        If the page is blank, stop the dev server, run{" "}
        <code className="rounded bg-muted px-1.5 py-0.5">npm run dev:clean</code>, then reload.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
        >
          Try again
        </button>
        <Link href="/areas" className={cn(buttonVariants(), "min-h-11")}>
          Back to areas
        </Link>
      </div>
    </div>
  );
}
