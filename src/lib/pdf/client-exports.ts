"use client";

import type {
  DistributorHistoryRow,
  ShopListItem,
  ShopStaffHistoryRow,
} from "@/lib/queries/shops";

/** Load PDF modules only in the browser when the user exports */
export async function runAllShopsPdfExport(
  shops: ShopListItem[],
  filterNote?: string
): Promise<void> {
  const [{ prepareShopPhotosForPdf }, { exportAllShopsPdf }] = await Promise.all([
    import("@/lib/pdf/prepare-shop-pdf"),
    import("@/lib/pdf/shops-pdf"),
  ]);

  const photosByShopId = await prepareShopPhotosForPdf(shops.map((s) => s.id));
  await exportAllShopsPdf(shops, photosByShopId, filterNote);
}

export async function runShopProfilePdfExport(
  shop: ShopListItem,
  history: {
    distributorHistory: DistributorHistoryRow[];
    shopStaffHistory: ShopStaffHistoryRow[];
  }
): Promise<void> {
  const [{ prepareShopProfilePdf }, { exportShopPdf }] = await Promise.all([
    import("@/lib/pdf/prepare-shop-pdf"),
    import("@/lib/pdf/shops-pdf"),
  ]);

  const pdfData = await prepareShopProfilePdf(shop.id);

  await exportShopPdf({
    shop,
    photos: pdfData.photos,
    distributor: pdfData.distributor,
    assignedStaff: pdfData.assignedStaff,
    distributorHistory: history.distributorHistory,
    shopStaffHistory: history.shopStaffHistory,
  });
}
