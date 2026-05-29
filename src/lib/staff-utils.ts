import type { StaffRole } from "@/types/database";
import type { StaffWithDistributor } from "@/lib/queries/staff";

export type StaffDistributorDisplay =
  | { kind: "active"; id: string; name: string }
  | { kind: "deleted"; name: string }
  | { kind: "none" };

export function isOrderBookerRole(role: StaffRole): boolean {
  return role === "OB" || role === "Both";
}

export function isSalesmanRole(role: StaffRole): boolean {
  return role === "SM" || role === "Both";
}

export function getStaffDistributorDisplay(
  member: Pick<StaffWithDistributor, "distributor" | "distributor_id" | "former_distributor_name">
): StaffDistributorDisplay {
  if (member.distributor?.id && member.distributor?.name) {
    return { kind: "active", id: member.distributor.id, name: member.distributor.name };
  }
  if (member.former_distributor_name?.trim()) {
    return { kind: "deleted", name: member.former_distributor_name.trim() };
  }
  return { kind: "none" };
}

export function getStaffForSalesmanFilter(staff: StaffWithDistributor[]) {
  return staff.filter((s) => isSalesmanRole(s.role));
}

export function getStaffForOrderBookerFilter(staff: StaffWithDistributor[]) {
  return staff.filter((s) => isOrderBookerRole(s.role));
}

export function getOrderBookersForDistributor(
  staff: StaffWithDistributor[],
  distributorId: string | null
): StaffWithDistributor[] {
  if (!distributorId) return [];
  return staff.filter(
    (s) => s.distributor_id === distributorId && isOrderBookerRole(s.role)
  );
}

export function getSalesmenForDistributor(
  staff: StaffWithDistributor[],
  distributorId: string | null
): StaffWithDistributor[] {
  if (!distributorId) return [];
  return staff.filter(
    (s) => s.distributor_id === distributorId && isSalesmanRole(s.role)
  );
}

export function countStaffForDistributor(
  staff: StaffWithDistributor[],
  distributorId: string
): number {
  return staff.filter((s) => s.distributor_id === distributorId).length;
}
