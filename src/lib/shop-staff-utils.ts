import type { ShopAssignedStaff } from "@/lib/queries/shops";
import {
  isOrderBookerRole,
  isSalesmanRole,
} from "@/lib/staff-utils";
import type { StaffWithDistributor } from "@/lib/queries/staff";

export function getShopOrderBookers(
  assigned: ShopAssignedStaff[]
): ShopAssignedStaff[] {
  return assigned.filter((s) => isOrderBookerRole(s.role));
}

export function getShopSalesmen(assigned: ShopAssignedStaff[]): ShopAssignedStaff[] {
  return assigned.filter((s) => isSalesmanRole(s.role));
}

export function staffEligibleAsOrderBooker(s: StaffWithDistributor): boolean {
  return isOrderBookerRole(s.role);
}

export function staffEligibleAsSalesman(s: StaffWithDistributor): boolean {
  return isSalesmanRole(s.role);
}

export function getOrderBookersForDistributorPicker(
  staff: StaffWithDistributor[],
  distributorId: string | null
): StaffWithDistributor[] {
  if (!distributorId) return [];
  return staff.filter(
    (s) => s.distributor_id === distributorId && staffEligibleAsOrderBooker(s)
  );
}

export function getSalesmenForDistributorPicker(
  staff: StaffWithDistributor[],
  distributorId: string | null
): StaffWithDistributor[] {
  if (!distributorId) return [];
  return staff.filter(
    (s) => s.distributor_id === distributorId && staffEligibleAsSalesman(s)
  );
}
