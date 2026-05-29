import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { ShopListItem } from "@/lib/queries/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";

export type DistributorRow = Database["public"]["Tables"]["distributors"]["Row"];

export type DistributorShopHistoryRow =
  Database["public"]["Tables"]["shop_distributor_history"]["Row"] & {
    shop: { id: string; name: string | null } | null;
  };

async function fetchDistributors(): Promise<DistributorRow[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase.from("distributors").select("*").order("name")
  );
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getDistributors(): Promise<DistributorRow[]> {
  return fetchDistributors();
}

export async function getDistributorById(id: string): Promise<DistributorRow | null> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase.from("distributors").select("*").eq("id", id).maybeSingle()
  );
  if (error) throw new Error(error.message);
  return data;
}

export async function getDistributorShops(distributorId: string): Promise<ShopListItem[]> {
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

export async function getDistributorStaff(
  distributorId: string
): Promise<StaffWithDistributor[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("staff")
      .select("*, distributor:distributors(id, name)")
      .eq("distributor_id", distributorId)
      .order("name")
  );
  if (error) throw new Error(error.message);
  return (data ?? []) as StaffWithDistributor[];
}

export async function getDistributorShopHistory(
  distributorId: string
): Promise<DistributorShopHistoryRow[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("shop_distributor_history")
      .select("*, shop:shops(id, name)")
      .eq("distributor_id", distributorId)
      .order("assigned_at", { ascending: false })
  );
  if (error) throw new Error(error.message);
  return (data ?? []) as DistributorShopHistoryRow[];
}
