import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Responsive grid for up to 5 shop photos — fits narrow forms and wide detail pages */
export function ShopPhotoGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid w-full min-w-0 max-w-full grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5",
        className
      )}
    >
      {children}
    </div>
  );
}

export const shopPhotoTileClass =
  "relative aspect-square w-full min-w-0 overflow-hidden rounded-xl border border-border/70 bg-muted";
