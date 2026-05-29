import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StaffRole } from "@/types/database";

const roleConfig: Record<
  StaffRole,
  { label: string; className: string }
> = {
  OB: {
    label: "Order Booker",
    className:
      "border border-blue-200/80 bg-blue-50 text-blue-800 hover:bg-blue-50",
  },
  SM: {
    label: "Salesman",
    className:
      "border border-emerald-200/80 bg-emerald-50 text-emerald-800 hover:bg-emerald-50",
  },
  Both: {
    label: "OB & SM",
    className:
      "border border-violet-200/80 bg-violet-50 text-violet-800 hover:bg-violet-50",
  },
};

type StaffRoleBadgeProps = {
  role: StaffRole;
  showFullLabel?: boolean;
  className?: string;
};

export function StaffRoleBadge({
  role,
  showFullLabel = false,
  className,
}: StaffRoleBadgeProps) {
  const config = roleConfig[role];

  return (
    <Badge
      variant="secondary"
      className={cn("rounded-md px-2 py-0.5 text-xs font-semibold", config.className, className)}
    >
      {showFullLabel ? config.label : role}
    </Badge>
  );
}
