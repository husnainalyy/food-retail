"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { actionError, type ActionResult } from "@/lib/actions/types";
import { SHOP_PHOTOS_BUCKET } from "@/lib/constants";
import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { Database, ShopCategory } from "@/types/database";

type ShopInsert = Database["public"]["Tables"]["shops"]["Insert"];
type ShopUpdate = Database["public"]["Tables"]["shops"]["Update"];

export type ShopFormData = {
  name?: string | null;
  shopkeeper_name?: string | null;
  phone?: string | null;
  category?: ShopCategory | null;
  address?: string | null;
  area_id?: string | null;
  sub_area_id?: string | null;
  distributor_id?: string | null;
  lat?: number | null;
  lng?: number | null;
  hint?: string | null;
};

function revalidateShops() {
  revalidateTag("shops");
  revalidatePath("/shops");
}

function parseShopPayload(data: ShopFormData): ShopInsert {
  return {
    name: data.name?.trim() || null,
    shopkeeper_name: data.shopkeeper_name?.trim() || null,
    phone: data.phone?.trim() || null,
    category: data.category || null,
    address: data.address?.trim() || null,
    area_id: data.area_id || null,
    sub_area_id: data.sub_area_id || null,
    distributor_id: data.distributor_id || null,
    lat: data.lat ?? null,
    lng: data.lng ?? null,
    hint: data.hint?.trim() || null,
  };
}

export async function createShop(data: ShopFormData): Promise<ActionResult & { id?: string }> {
  const supabase = createClient();
  const { data: shop, error } = await queryWithTimeout(
    supabase.from("shops").insert(parseShopPayload(data)).select("id").single()
  );

  if (error) return actionError(error.message);
  revalidateShops();
  return { success: true, id: shop.id };
}

export async function updateShop(
  id: string,
  data: ShopFormData
): Promise<ActionResult> {
  const supabase = createClient();
  const payload: ShopUpdate = parseShopPayload(data);
  const { error } = await queryWithTimeout(
    supabase.from("shops").update(payload).eq("id", id)
  );

  if (error) return actionError(error.message);
  revalidateShops();
  revalidatePath(`/shops/${id}`);
  return { success: true };
}

export async function deleteShop(id: string): Promise<ActionResult> {
  const supabase = createClient();

  const { data: photos } = await queryWithTimeout(
    supabase.from("shop_photos").select("storage_path").eq("shop_id", id)
  );

  if (photos?.length) {
    await queryWithTimeout(
      supabase.storage
        .from(SHOP_PHOTOS_BUCKET)
        .remove(photos.map((p) => p.storage_path))
    );
  }

  const { error } = await queryWithTimeout(
    supabase.from("shops").delete().eq("id", id)
  );

  if (error) return actionError(error.message);
  revalidateShops();
  return { success: true };
}

export async function uploadShopPhotos(
  shopId: string,
  formData: FormData
): Promise<ActionResult> {
  const files = formData.getAll("photos").filter((f): f is File => f instanceof File);
  if (files.length === 0) return { success: true };

  const supabase = createClient();

  const { count } = await queryWithTimeout(
    supabase
      .from("shop_photos")
      .select("*", { count: "exact", head: true })
      .eq("shop_id", shopId)
  );

  const existing = count ?? 0;
  if (existing + files.length > 5) {
    return actionError("Maximum 5 photos per shop.");
  }

  for (const file of files) {
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${shopId}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await queryWithTimeout(
      supabase.storage.from(SHOP_PHOTOS_BUCKET).upload(path, file, {
        contentType: file.type,
        upsert: false,
      })
    );

    if (uploadError) return actionError(uploadError.message);

    const { error: dbError } = await queryWithTimeout(
      supabase.from("shop_photos").insert({ shop_id: shopId, storage_path: path })
    );

    if (dbError) return actionError(dbError.message);
  }

  revalidateShops();
  revalidatePath(`/shops/${shopId}`);
  return { success: true };
}

export async function deleteShopPhoto(
  photoId: string,
  storagePath: string,
  shopId: string
): Promise<ActionResult> {
  const supabase = createClient();

  await queryWithTimeout(
    supabase.storage.from(SHOP_PHOTOS_BUCKET).remove([storagePath])
  );

  const { error } = await queryWithTimeout(
    supabase.from("shop_photos").delete().eq("id", photoId)
  );

  if (error) return actionError(error.message);
  revalidateShops();
  revalidatePath(`/shops/${shopId}`);
  return { success: true };
}
