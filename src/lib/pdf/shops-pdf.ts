import { createReportDoc, saveReport } from "@/lib/pdf/document";
import type { PdfImageData } from "@/lib/pdf/images";
import { installProfileFooter } from "@/lib/pdf/profile-layout";
import { renderShopProfilePdf } from "@/lib/pdf/shop-profile-pdf";
import { renderShopsDirectoryPdf } from "@/lib/pdf/shops-directory-pdf";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import type {
  DistributorHistoryRow,
  ShopListItem,
  ShopStaffHistoryRow,
} from "@/lib/queries/shops";

export type ShopPdfPhotos = Record<string, PdfImageData[]>;

export async function exportAllShopsPdf(
  shops: ShopListItem[],
  photosByShopId: ShopPdfPhotos = {},
  filterNote?: string
): Promise<void> {
  const doc = createReportDoc("portrait");

  renderShopsDirectoryPdf(doc, { shops, photosByShopId, filterNote });
  installProfileFooter(doc, "Shop directory");

  saveReport(doc, "shops-directory");
}

export type ShopDetailPdfData = {
  shop: ShopListItem;
  photos?: PdfImageData[];
  distributor?: DistributorRow | null;
  assignedStaff?: StaffWithDistributor[];
  distributorRoster?: StaffWithDistributor[];
  distributorHistory?: DistributorHistoryRow[];
  shopStaffHistory?: ShopStaffHistoryRow[];
};

export async function exportShopPdf(data: ShopDetailPdfData): Promise<void> {
  const doc = createReportDoc("portrait");

  renderShopProfilePdf(doc, {
    shop: data.shop,
    photos: data.photos,
    distributor: data.distributor,
    assignedStaff: data.assignedStaff,
    distributorHistory: data.distributorHistory,
    shopStaffHistory: data.shopStaffHistory,
  });
  installProfileFooter(doc, "Shop profile");

  const slug = data.shop.name?.trim()
    ? `shop-${data.shop.name}`
    : `shop-${data.shop.id.slice(0, 8)}`;
  saveReport(doc, slug);
}
