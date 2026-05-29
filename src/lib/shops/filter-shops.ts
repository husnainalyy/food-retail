import type { ShopListItem } from "@/lib/queries/shops";
import { isOrderBookerRole, isSalesmanRole } from "@/lib/staff-utils";

export type ShopFilters = {
  areaId: string | null;
  subAreaId: string | null;
  category: string | null;
  distributorId: string | null;
  salesmanId: string | null;
  orderBookerId: string | null;
};

export const emptyShopFilters: ShopFilters = {
  areaId: null,
  subAreaId: null,
  category: null,
  distributorId: null,
  salesmanId: null,
  orderBookerId: null,
};

export function hasActiveShopFilters(filters: ShopFilters): boolean {
  return Object.values(filters).some((v) => v != null);
}

export function filterShops(shops: ShopListItem[], filters: ShopFilters): ShopListItem[] {
  return shops.filter((shop) => {
    if (filters.areaId && shop.area_id !== filters.areaId) return false;
    if (filters.subAreaId && shop.sub_area_id !== filters.subAreaId) return false;
    if (filters.category && shop.category !== filters.category) return false;
    if (filters.distributorId && shop.distributor_id !== filters.distributorId)
      return false;

    if (filters.salesmanId) {
      const assigned = shop.assigned_staff.some(
        (s) => s.id === filters.salesmanId && isSalesmanRole(s.role)
      );
      if (!assigned) return false;
    }

    if (filters.orderBookerId) {
      const assigned = shop.assigned_staff.some(
        (s) => s.id === filters.orderBookerId && isOrderBookerRole(s.role)
      );
      if (!assigned) return false;
    }

    return true;
  });
}
