"use server";

import { getShopPhotos, getSignedPhotoUrls } from "@/lib/queries/shops";

export async function fetchShopPhotoUrls(shopId: string) {
  const photos = await getShopPhotos(shopId);
  const paths = photos.map((p) => p.storage_path);
  const urls = await getSignedPhotoUrls(paths);
  return photos.map((photo) => ({
    id: photo.id,
    storage_path: photo.storage_path,
    url: urls[photo.storage_path] ?? null,
  }));
}

/** Signed URLs for PDF export — keyed by shop id */
export async function fetchShopPhotoUrlsForPdf(
  shopIds: string[]
): Promise<Record<string, string[]>> {
  if (shopIds.length === 0) return {};

  const uniqueIds = Array.from(new Set(shopIds));
  const entries = await Promise.all(
    uniqueIds.map(async (shopId) => {
      const rows = await fetchShopPhotoUrls(shopId);
      const urls = rows.map((r) => r.url).filter((u): u is string => Boolean(u));
      return [shopId, urls] as const;
    })
  );

  return Object.fromEntries(entries);
}
