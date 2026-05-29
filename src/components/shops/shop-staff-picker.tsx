"use client";

import { StaffRoleBadge } from "@/components/common/staff-role-badge";
import {
  getOrderBookersForDistributorPicker,
  getSalesmenForDistributorPicker,
} from "@/lib/shop-staff-utils";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { cn } from "@/lib/utils";

type ShopStaffPickerProps = {
  staff: StaffWithDistributor[];
  distributorId: string | null;
  orderBookerIds: string[];
  salesmanIds: string[];
  onOrderBookerIdsChange: (ids: string[]) => void;
  onSalesmanIdsChange: (ids: string[]) => void;
};

function CheckboxGroup({
  title,
  hint,
  options,
  selectedIds,
  onToggle,
  emptyMessage,
}: {
  title: string;
  hint: string;
  options: StaffWithDistributor[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  emptyMessage: string;
}) {
  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="text-sm font-semibold text-foreground">{title}</legend>
      <p className="text-xs text-muted-foreground">{hint}</p>
      {options.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-3 py-4 text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      ) : (
        <ul className="max-h-52 space-y-2 overflow-y-auto rounded-xl border border-border/70 bg-muted/10 p-2 sm:max-h-64">
          {options.map((member) => {
            const checked = selectedIds.includes(member.id);
            return (
              <li key={member.id}>
                <label
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors",
                    checked ? "bg-primary/10 ring-1 ring-primary/20" : "hover:bg-muted/50"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(member.id)}
                    className="size-4 shrink-0 rounded border-input accent-primary"
                  />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                    {member.name}
                  </span>
                  <StaffRoleBadge role={member.role} />
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </fieldset>
  );
}

export function ShopStaffPicker({
  staff,
  distributorId,
  orderBookerIds,
  salesmanIds,
  onOrderBookerIdsChange,
  onSalesmanIdsChange,
}: ShopStaffPickerProps) {
  const orderBookerOptions = getOrderBookersForDistributorPicker(staff, distributorId);
  const salesmanOptions = getSalesmenForDistributorPicker(staff, distributorId);

  function toggleOb(id: string) {
    onOrderBookerIdsChange(
      orderBookerIds.includes(id)
        ? orderBookerIds.filter((x) => x !== id)
        : [...orderBookerIds, id]
    );
  }

  function toggleSm(id: string) {
    onSalesmanIdsChange(
      salesmanIds.includes(id) ? salesmanIds.filter((x) => x !== id) : [...salesmanIds, id]
    );
  }

  if (!distributorId) {
    return (
      <div className="rounded-xl border border-border/70 bg-muted/20 px-4 py-5 text-sm text-muted-foreground">
        Select a distributor first, then choose which order bookers and salesmen cover this
        shop.
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-2xl border border-border/70 bg-card/50 p-4 sm:p-5">
      <p className="text-xs leading-relaxed text-muted-foreground">
        Only staff on the selected distributor are listed. Pick who actually visits this shop
        — not everyone on the route.
      </p>
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        <CheckboxGroup
          title="Order bookers"
          hint="Who books orders at this shop"
          options={orderBookerOptions}
          selectedIds={orderBookerIds}
          onToggle={toggleOb}
          emptyMessage="No order bookers on this distributor."
        />
        <CheckboxGroup
          title="Salesmen"
          hint="Who delivers / sells at this shop"
          options={salesmanOptions}
          selectedIds={salesmanIds}
          onToggle={toggleSm}
          emptyMessage="No salesmen on this distributor."
        />
      </div>
    </div>
  );
}
