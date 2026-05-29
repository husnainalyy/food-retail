import type { jsPDF } from "jspdf";

import { drawShopPhotosRow, type PdfImageData } from "@/lib/pdf/images";
import {
  drawProfileClosing,
  drawProfileHero,
  drawProfileMetaRow,
  drawProfileRule,
  drawProfileSectionHeading,
  drawProfileTwoColumns,
  ensureProfileSpace,
  pdfTimestamp,
  type ProfileField,
} from "@/lib/pdf/profile-layout";
import { PDF_LAYOUT } from "@/lib/pdf/theme";
import type { ShopListItem } from "@/lib/queries/shops";
import { getShopOrderBookers, getShopSalesmen } from "@/lib/shop-staff-utils";
import {
  formatCoordinates,
  formatDate,
  formatPhone,
  getMapsUrl,
} from "@/lib/utils";

export type ShopsDirectoryPdfData = {
  shops: ShopListItem[];
  photosByShopId?: Record<string, PdfImageData[]>;
  filterNote?: string;
};

function hasText(value?: string | null): boolean {
  return Boolean(value?.trim());
}

function shopDetailFields(shop: ShopListItem): ProfileField[] {
  const fields: ProfileField[] = [];
  if (hasText(shop.shopkeeper_name)) {
    fields.push({ label: "Shopkeeper", value: shop.shopkeeper_name!.trim() });
  }
  if (hasText(shop.phone)) {
    fields.push({ label: "Phone", value: formatPhone(shop.phone) });
  }
  if (hasText(shop.address)) {
    fields.push({ label: "Address", value: shop.address!.trim() });
  }
  if (hasText(shop.hint)) {
    fields.push({ label: "Landmark / hint", value: shop.hint!.trim() });
  }
  if (shop.lat != null && shop.lng != null) {
    fields.push({ label: "GPS", value: formatCoordinates(shop.lat, shop.lng) });
  }
  const maps = getMapsUrl(shop.lat, shop.lng);
  if (maps) fields.push({ label: "Maps", value: maps });
  fields.push({ label: "Recorded", value: formatDate(shop.created_at) });
  return fields;
}

function shopTeamFields(shop: ShopListItem): ProfileField[] {
  const fields: ProfileField[] = [];
  if (hasText(shop.distributor?.name)) {
    fields.push({ label: "Distributor", value: shop.distributor!.name.trim() });
  }
  const ob = getShopOrderBookers(shop.assigned_staff ?? []).map((s) => s.name);
  const sm = getShopSalesmen(shop.assigned_staff ?? []).map((s) => s.name);
  if (ob.length) fields.push({ label: "Order bookers", value: ob.map((n) => `• ${n}`).join("\n") });
  if (sm.length) fields.push({ label: "Salesmen", value: sm.map((n) => `• ${n}`).join("\n") });
  if (!fields.length) {
    fields.push({ label: "Team", value: "No distributor or staff assigned yet." });
  }
  return fields;
}

function estimateShopEntryHeight(shop: ShopListItem, photoCount: number): number {
  let h = 38;
  h += shopDetailFields(shop).length * 6;
  h += shopTeamFields(shop).length * 6;
  if (photoCount > 0) h += 42;
  return Math.min(Math.max(h, 50), 120);
}

function renderShopEntry(
  doc: jsPDF,
  y: number,
  shop: ShopListItem,
  index: number,
  photos: PdfImageData[]
): number {
  y = ensureProfileSpace(doc, y, estimateShopEntryHeight(shop, photos.length));

  const area = [shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ") || "—";
  const shopTitle = shop.name?.trim() || "Unnamed shop";

  y = drawProfileSectionHeading(doc, y, `${index}. ${shopTitle}`);
  y = drawProfileMetaRow(doc, y, [
    {
      label: "Shop type",
      value: shop.category ? `Category ${shop.category}` : "—",
    },
    { label: "Area", value: area },
    {
      label: "Phone",
      value: hasText(shop.phone) ? formatPhone(shop.phone) : "—",
    },
  ]);

  y = drawProfileTwoColumns(
    doc,
    y,
    {
      heading: "Shop",
      title: shopTitle,
      fields: shopDetailFields(shop),
    },
    {
      heading: "Team",
      title: shop.distributor?.name?.trim() || "Coverage",
      fields: shopTeamFields(shop),
    }
  );

  if (photos.length > 0) {
    y = ensureProfileSpace(doc, y, 40);
    y = drawProfileSectionHeading(doc, y, `Photos (${photos.length})`);
    y = drawShopPhotosRow(doc, y, photos, { thumbHeightMm: 28 });
  }

  return drawProfileRule(doc, y + 2);
}

export function renderShopsDirectoryPdf(doc: jsPDF, data: ShopsDirectoryPdfData): number {
  const { shops, photosByShopId = {}, filterNote } = data;

  const areas = new Set(shops.map((s) => s.area?.name).filter(Boolean)).size;
  const withTeam = shops.filter(
    (s) => (s.assigned_staff ?? []).length > 0 || s.distributor?.name
  ).length;

  let y = PDF_LAYOUT.marginTop + 4;

  y = drawProfileHero(doc, y, "SHOP DIRECTORY", "Retail outlet register");
  y = drawProfileMetaRow(doc, y, [
    { label: "Total shops", value: String(shops.length) },
    { label: "Areas", value: String(areas) },
    { label: "With team", value: String(withTeam) },
    { label: "Generated", value: pdfTimestamp() },
  ]);

  if (filterNote?.trim()) {
    y = drawProfileMetaRow(doc, y, [{ label: "Note", value: filterNote.trim() }]);
  }

  y = drawProfileRule(doc, y);

  for (let i = 0; i < shops.length; i++) {
    const shop = shops[i];
    y = renderShopEntry(doc, y, shop, i + 1, photosByShopId[shop.id] ?? []);
  }

  drawProfileClosing(doc, y);
  return y;
}
