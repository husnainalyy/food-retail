"use server";

import { getDistributorById } from "@/lib/queries/distributors";
import type { DistributorRow } from "@/lib/queries/distributors";
import { getShopById } from "@/lib/queries/shops";
import { getStaffByDistributor } from "@/lib/queries/staff";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";

export type ShopPdfTeamContext = {
  distributor: DistributorRow | null;
  assignedStaff: StaffWithDistributor[];
  /** All field staff on the shop's distributor (for route context) */
  distributorRoster: StaffWithDistributor[];
};

export async function fetchShopPdfTeamContext(
  shopId: string
): Promise<ShopPdfTeamContext | null> {
  const shop = await getShopById(shopId);
  if (!shop) return null;

  const distributorId = shop.distributor_id;
  const assignedIds = shop.assigned_staff.map((s) => s.id);

  const [distributor, distributorRoster] = await Promise.all([
    distributorId ? getDistributorById(distributorId) : Promise.resolve(null),
    distributorId ? getStaffByDistributor(distributorId) : Promise.resolve([]),
  ]);

  let assignedStaff: StaffWithDistributor[] = [];
  if (assignedIds.length > 0) {
    const supabase = createClient();
    const { data, error } = await queryWithTimeout(
      supabase
        .from("staff")
        .select("*, distributor:distributors(id, name)")
        .in("id", assignedIds)
        .order("name")
    );
    if (error) throw new Error(error.message);
    assignedStaff = (data ?? []) as StaffWithDistributor[];
  }

  return {
    distributor: distributor ?? null,
    assignedStaff,
    distributorRoster,
  };
}
