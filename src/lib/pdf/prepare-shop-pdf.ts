import { fetchShopPhotoUrlsForPdf } from "@/lib/actions/photos";
import { fetchShopPdfTeamContext } from "@/lib/actions/shop-pdf";
import { loadImagesForPdf, type PdfImageData } from "@/lib/pdf/images";
import type { ShopPdfPhotos } from "@/lib/pdf/shops-pdf";

/** Load shop photos from storage for embedding in PDFs */
export async function prepareShopPhotosForPdf(
  shopIds: string[]
): Promise<ShopPdfPhotos> {
  const urlsByShop = await fetchShopPhotoUrlsForPdf(shopIds);
  const result: ShopPdfPhotos = {};

  await Promise.all(
    Object.entries(urlsByShop).map(async ([shopId, urls]) => {
      if (!urls.length) return;
      const images = await loadImagesForPdf(urls);
      if (images.length > 0) result[shopId] = images;
    })
  );

  return result;
}

export async function prepareShopProfilePhotosForPdf(
  shopId: string
): Promise<PdfImageData[]> {
  const map = await prepareShopPhotosForPdf([shopId]);
  return map[shopId] ?? [];
}

/** Photos + full distributor / team records for single-shop PDF */
export async function prepareShopProfilePdf(shopId: string) {
  const [photos, team] = await Promise.all([
    prepareShopProfilePhotosForPdf(shopId),
    fetchShopPdfTeamContext(shopId),
  ]);

  return {
    photos,
    distributor: team?.distributor ?? null,
    assignedStaff: team?.assignedStaff ?? [],
    distributorRoster: team?.distributorRoster ?? [],
  };
}
