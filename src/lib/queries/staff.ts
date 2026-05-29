import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { ShopListItem } from "@/lib/queries/shops";

export type StaffRow = Database["public"]["Tables"]["staff"]["Row"];

export type StaffWithDistributor = StaffRow & {
  distributor: { id: string; name: string } | null;
};

export type StaffDistributorHistoryRow =
  Database["public"]["Tables"]["staff_distributor_history"]["Row"];

async function fetchStaff(): Promise<StaffWithDistributor[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("staff")
      .select("*, distributor:distributors(id, name)")
      .order("name")
  );
  if (error) throw new Error(error.message);
  return (data ?? []) as StaffWithDistributor[];
}

export async function getStaff(): Promise<StaffWithDistributor[]> {
  return fetchStaff();
}

export async function getStaffById(id: string): Promise<StaffWithDistributor | null> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("staff")
      .select("*, distributor:distributors(id, name)")
      .eq("id", id)
      .maybeSingle()
  );
  if (error) throw new Error(error.message);
  return data as StaffWithDistributor | null;
}

export async function getStaffByDistributor(
  distributorId: string
): Promise<StaffWithDistributor[]> {
  const all = await fetchStaff();
  return all.filter((s) => s.distributor_id === distributorId);
}

export async function getStaffShops(distributorId: string | null): Promise<ShopListItem[]> {
  if (!distributorId) return [];
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("shops")
      .select(
        `
        *,
        area:areas(id, name),
        sub_area:sub_areas(id, name),
        distributor:distributors(id, name)
      `
      )
      .eq("distributor_id", distributorId)
      .order("created_at", { ascending: false })
  );
  if (error) throw new Error(error.message);
  return (data ?? []) as ShopListItem[];
}

/** Team assignment changes for a distributor (OB/SM moves affecting shops on that route). */
export async function getStaffDistributorHistoryForDistributor(
  distributorId: string
): Promise<StaffDistributorHistoryRow[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("staff_distributor_history")
      .select("*")
      .eq("distributor_id", distributorId)
      .order("assigned_at", { ascending: false })
  );
  if (error) throw new Error(error.message);
  return data ?? [];
}
