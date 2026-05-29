import { SHOP_PHOTOS_BUCKET } from "@/lib/constants";
import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { Database, StaffRole } from "@/types/database";

export type ShopRow = Database["public"]["Tables"]["shops"]["Row"];
export type ShopPhotoRow = Database["public"]["Tables"]["shop_photos"]["Row"];
export type DistributorHistoryRow =
  Database["public"]["Tables"]["shop_distributor_history"]["Row"];
export type ShopStaffHistoryRow =
  Database["public"]["Tables"]["shop_staff_history"]["Row"];

export type ShopAssignedStaff = {
  id: string;
  name: string;
  role: StaffRole;
};

export type ShopListItem = ShopRow & {
  area: { id: string; name: string } | null;
  sub_area: { id: string; name: string } | null;
  distributor: { id: string; name: string } | null;
  assigned_staff: ShopAssignedStaff[];
};

export type ShopPhotoWithUrl = ShopPhotoRow & {
  signed_url: string | null;
};

const SHOP_SELECT_BASE = `
  *,
  area:areas(id, name),
  sub_area:sub_areas(id, name),
  distributor:distributors(id, name)
`;

const SHOP_SELECT = `
  ${SHOP_SELECT_BASE},
  shop_staff(staff:staff(id, name, role))
`;

function isMissingShopStaffTable(message: string) {
  return message.includes("shop_staff");
}

type ShopStaffJoinRow = {
  staff: { id: string; name: string; role: StaffRole } | null;
};

function mapAssignedStaff(shopStaff: unknown): ShopAssignedStaff[] {
  if (!Array.isArray(shopStaff)) return [];
  const seen = new Set<string>();
  const result: ShopAssignedStaff[] = [];

  for (const row of shopStaff as ShopStaffJoinRow[]) {
    const s = row.staff;
    if (!s?.id || seen.has(s.id)) continue;
    seen.add(s.id);
    result.push({ id: s.id, name: s.name, role: s.role });
  }

  return result.sort((a, b) => a.name.localeCompare(b.name));
}

function mapShopRow(raw: Record<string, unknown>): ShopListItem {
  const { shop_staff, ...rest } = raw;
  return {
    ...(rest as ShopRow & {
      area: ShopListItem["area"];
      sub_area: ShopListItem["sub_area"];
      distributor: ShopListItem["distributor"];
    }),
    assigned_staff: mapAssignedStaff(shop_staff),
  };
}

async function fetchShops(): Promise<ShopListItem[]> {
  const supabase = createClient();
  let { data, error } = await queryWithTimeout(
    supabase.from("shops").select(SHOP_SELECT).order("created_at", { ascending: false })
  );

  if (error && isMissingShopStaffTable(error.message)) {
    const fallback = await queryWithTimeout(
      supabase.from("shops").select(SHOP_SELECT_BASE).order("created_at", { ascending: false })
    );
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapShopRow(row as Record<string, unknown>));
}

async function fetchShopById(id: string): Promise<ShopListItem | null> {
  const supabase = createClient();
  let { data, error } = await queryWithTimeout(
    supabase.from("shops").select(SHOP_SELECT).eq("id", id).maybeSingle()
  );

  if (error && isMissingShopStaffTable(error.message)) {
    const fallback = await queryWithTimeout(
      supabase.from("shops").select(SHOP_SELECT_BASE).eq("id", id).maybeSingle()
    );
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error) throw new Error(error.message);
  if (!data) return null;
  return mapShopRow(data as Record<string, unknown>);
}

async function fetchShopPhotos(shopId: string): Promise<ShopPhotoRow[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("shop_photos")
      .select("*")
      .eq("shop_id", shopId)
      .order("uploaded_at")
  );
  if (error) throw new Error(error.message);
  return data ?? [];
}

async function fetchDistributorHistory(
  shopId: string
): Promise<DistributorHistoryRow[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("shop_distributor_history")
      .select("*")
      .eq("shop_id", shopId)
      .order("assigned_at", { ascending: false })
  );
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getShopStaffHistory(
  shopId: string
): Promise<ShopStaffHistoryRow[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("shop_staff_history")
      .select("*")
      .eq("shop_id", shopId)
      .order("recorded_at", { ascending: false })
  );
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getSignedPhotoUrls(
  paths: string[]
): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const supabase = createClient();
  const urls: Record<string, string> = {};

  await Promise.all(
    paths.map(async (path) => {
      const { data, error } = await queryWithTimeout(
        supabase.storage
          .from(SHOP_PHOTOS_BUCKET)
          .createSignedUrl(path, 3600)
      );
      if (!error && data?.signedUrl) {
        urls[path] = data.signedUrl;
      }
    })
  );

  return urls;
}

export async function getShops(): Promise<ShopListItem[]> {
  return fetchShops();
}

export async function getShopById(id: string): Promise<ShopListItem | null> {
  return fetchShopById(id);
}

export async function getShopPhotos(shopId: string): Promise<ShopPhotoRow[]> {
  return fetchShopPhotos(shopId);
}

export async function getDistributorHistory(
  shopId: string
): Promise<DistributorHistoryRow[]> {
  return fetchDistributorHistory(shopId);
}
