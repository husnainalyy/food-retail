"use client";

import { SelectField } from "@/components/common/select-field";
import { SHOP_CATEGORIES } from "@/lib/constants";
import type { ShopFilters } from "@/lib/shops/filter-shops";
import {
  getStaffForOrderBookerFilter,
  getStaffForSalesmanFilter,
} from "@/lib/staff-utils";
import type { AreaWithSubAreas } from "@/lib/queries/areas";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { StaffWithDistributor } from "@/lib/queries/staff";

type ShopFiltersBarProps = {
  areas: AreaWithSubAreas[];
  distributors: DistributorRow[];
  staff: StaffWithDistributor[];
  filters: ShopFilters;
  onChange: (filters: ShopFilters) => void;
};

const allOption = { value: "__all__", label: "All" };

export function ShopFiltersBar({
  areas,
  distributors,
  staff,
  filters,
  onChange,
}: ShopFiltersBarProps) {
  const subAreas = filters.areaId
    ? areas.find((a) => a.id === filters.areaId)?.sub_areas ?? []
    : [];

  const salesmen = getStaffForSalesmanFilter(staff);
  const orderBookers = getStaffForOrderBookerFilter(staff);

  function setFilter(patch: Partial<ShopFilters>) {
    onChange({ ...filters, ...patch });
  }

  function selectValue(value: string | null) {
    return value && value !== "__all__" ? value : undefined;
  }

  function handleSelect(
    key: keyof ShopFilters,
    value: string | null,
    resetSubArea = false
  ) {
    const parsed = selectValue(value) ?? null;
    if (resetSubArea) {
      setFilter({ [key]: parsed, subAreaId: null });
    } else {
      setFilter({ [key]: parsed });
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <SelectField
        id="filter-area"
        label="Area"
        placeholder="All areas"
        value={filters.areaId ?? "__all__"}
        onValueChange={(v) => handleSelect("areaId", v, true)}
        options={[allOption, ...areas.map((a) => ({ value: a.id, label: a.name }))]}
        triggerClassName="w-full"
      />
      <SelectField
        id="filter-sub-area"
        label="Sub area"
        placeholder="All sub areas"
        value={filters.subAreaId ?? "__all__"}
        onValueChange={(v) => handleSelect("subAreaId", v)}
        options={[
          allOption,
          ...subAreas.map((s) => ({ value: s.id, label: s.name })),
        ]}
        disabled={!filters.areaId}
        triggerClassName="w-full"
      />
      <SelectField
        id="filter-category"
        label="Category"
        placeholder="All"
        value={filters.category ?? "__all__"}
        onValueChange={(v) => handleSelect("category", v)}
        options={[
          allOption,
          ...SHOP_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
        ]}
        triggerClassName="w-full"
      />
      <SelectField
        id="filter-distributor"
        label="Distributor"
        placeholder="All"
        value={filters.distributorId ?? "__all__"}
        onValueChange={(v) => handleSelect("distributorId", v)}
        options={[
          allOption,
          ...distributors.map((d) => ({ value: d.id, label: d.name })),
        ]}
        triggerClassName="w-full"
      />
      <SelectField
        id="filter-salesman"
        label="Salesman"
        placeholder="All"
        value={filters.salesmanId ?? "__all__"}
        onValueChange={(v) => handleSelect("salesmanId", v)}
        options={[
          allOption,
          ...salesmen.map((s) => ({ value: s.id, label: s.name })),
        ]}
        triggerClassName="w-full"
      />
      <SelectField
        id="filter-order-booker"
        label="Order booker"
        placeholder="All"
        value={filters.orderBookerId ?? "__all__"}
        onValueChange={(v) => handleSelect("orderBookerId", v)}
        options={[
          allOption,
          ...orderBookers.map((s) => ({ value: s.id, label: s.name })),
        ]}
        triggerClassName="w-full"
      />
    </div>
  );
}
