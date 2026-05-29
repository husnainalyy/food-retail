import Link from "next/link";

import type { StaffDistributorDisplay } from "@/lib/staff-utils";
import { cn } from "@/lib/utils";

type FormerDistributorLabelProps = {
  display: StaffDistributorDisplay;
  className?: string;
  linkClassName?: string;
};

export function FormerDistributorLabel({
  display,
  className,
  linkClassName,
}: FormerDistributorLabelProps) {
  if (display.kind === "active") {
    return (
      <Link
        href={`/distributors/${display.id}`}
        className={cn("font-medium text-primary hover:underline", linkClassName)}
      >
        {display.name}
      </Link>
    );
  }

  if (display.kind === "deleted") {
    return (
      <span className={cn("text-foreground", className)}>
        <span className="font-medium">{display.name}</span>
        <span className="ml-1.5 inline-flex rounded-md bg-muted px-1.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-wide text-muted-foreground">
          Deleted
        </span>
      </span>
    );
  }

  return <span className={cn("text-muted-foreground", className)}>No distributor</span>;
}
