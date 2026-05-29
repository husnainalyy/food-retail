import type { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import { roleLabel, pdfTimestamp } from "@/lib/pdf/format";
import { drawShopPhotosRow, type PdfImageData } from "@/lib/pdf/images";
import {
  drawProfileClosing,
  drawProfileHero,
  drawProfileMetaRow,
  drawProfileNote,
  drawProfileRule,
  drawProfileSectionHeading,
  drawProfileTwoColumns,
  ensureProfileSpace,
  type ProfileField,
} from "@/lib/pdf/profile-layout";
import { getContentWidth } from "@/lib/pdf/table";
import { PDF_LAYOUT, PDF_PROFILE, PDF_PROFILE_FONT } from "@/lib/pdf/theme";
import type { DistributorRow } from "@/lib/queries/distributors";
import { isOrderBookerRole, isSalesmanRole } from "@/lib/staff-utils";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import type {
  DistributorHistoryRow,
  ShopListItem,
  ShopStaffHistoryRow,
} from "@/lib/queries/shops";
import {
  formatCoordinates,
  formatDate,
  formatPhone,
  getMapsUrl,
} from "@/lib/utils";

export type ShopProfilePdfData = {
  shop: ShopListItem;
  photos?: PdfImageData[];
  distributor?: DistributorRow | null;
  assignedStaff?: StaffWithDistributor[];
  distributorHistory?: DistributorHistoryRow[];
  shopStaffHistory?: ShopStaffHistoryRow[];
};

function hasText(value?: string | null): boolean {
  return Boolean(value?.trim());
}

function shopFields(shop: ShopListItem): ProfileField[] {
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
  const area = [shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ");
  if (area) fields.push({ label: "Area", value: area });
  if (shop.category) fields.push({ label: "Shop type", value: `Category ${shop.category}` });
  if (hasText(shop.hint)) fields.push({ label: "Landmark / hint", value: shop.hint!.trim() });
  return fields;
}

function distributorFields(d: DistributorRow): ProfileField[] {
  const fields: ProfileField[] = [];
  if (hasText(d.contact_person)) {
    fields.push({ label: "Contact person", value: d.contact_person!.trim() });
  }
  if (hasText(d.phone)) fields.push({ label: "Phone", value: formatPhone(d.phone) });
  if (hasText(d.phone_secondary)) {
    fields.push({ label: "Other phone", value: formatPhone(d.phone_secondary) });
  }
  if (hasText(d.email)) fields.push({ label: "Email", value: d.email!.trim() });
  if (hasText(d.city)) fields.push({ label: "City", value: d.city!.trim() });
  if (hasText(d.address)) fields.push({ label: "Address", value: d.address!.trim() });
  return fields;
}

function drawTwoColumnParties(
  doc: jsPDF,
  y: number,
  shop: ShopListItem,
  distributor: DistributorRow | null
): number {
  const shopTitle = shop.name?.trim() || "Unnamed shop";
  const right = distributor
    ? {
        heading: "Distributor",
        title: distributor.name,
        fields: distributorFields(distributor),
      }
    : {
        heading: "Distributor",
        title: shop.distributor?.name?.trim() || "Not assigned",
        fields: [{ label: "Status", value: "No distributor linked to this shop yet." }],
      };

  return drawProfileTwoColumns(doc, y, {
    heading: "Shop",
    title: shopTitle,
    fields: shopFields(shop),
  }, right);
}

function staffRows(staff: StaffWithDistributor[]): string[][] {
  return staff.map((s) => [
    s.name,
    roleLabel(s.role),
    hasText(s.phone) ? formatPhone(s.phone) : "",
  ]);
}

function renderPeopleTable(
  doc: jsPDF,
  startY: number,
  title: string,
  members: StaffWithDistributor[],
  emptyNote: string
): number {
  const y = drawProfileSectionHeading(doc, startY, title);

  if (members.length === 0) {
    return drawProfileNote(doc, y, emptyNote);
  }

  autoTable(doc, {
    startY: y,
    tableWidth: getContentWidth(doc),
    margin: { left: PDF_LAYOUT.marginX, right: PDF_LAYOUT.marginX, bottom: 20 },
    head: [["Name", "Role", "Phone"]],
    body: staffRows(members),
    theme: "plain",
    styles: {
      font: "helvetica",
      fontSize: PDF_PROFILE_FONT.body,
      cellPadding: { top: 3, right: 4, bottom: 3, left: 4 },
      textColor: PDF_PROFILE.text,
      lineColor: PDF_PROFILE.border,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: PDF_PROFILE.accentLight,
      textColor: PDF_PROFILE.accent,
      fontStyle: "bold",
      fontSize: PDF_PROFILE_FONT.meta,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252] as [number, number, number],
    },
  });

  return (
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y
  ) + 8;
}

function renderHistoryTable(
  doc: jsPDF,
  startY: number,
  title: string,
  head: string[],
  body: string[][]
): number {
  if (body.length === 0) return startY;

  const y = drawProfileSectionHeading(doc, startY, title);

  autoTable(doc, {
    startY: y,
    tableWidth: getContentWidth(doc),
    margin: { left: PDF_LAYOUT.marginX, right: PDF_LAYOUT.marginX, bottom: 20 },
    head: [head],
    body,
    theme: "plain",
    styles: {
      font: "helvetica",
      fontSize: PDF_PROFILE_FONT.small,
      cellPadding: 3,
      textColor: PDF_PROFILE.text,
      lineColor: PDF_PROFILE.border,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: PDF_PROFILE.accentLight,
      textColor: PDF_PROFILE.accent,
      fontStyle: "bold",
    },
  });

  return (
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y
  ) + 8;
}

function drawLocationSection(doc: jsPDF, y: number, shop: ShopListItem): number {
  if (shop.lat == null || shop.lng == null) return y;

  y = drawProfileSectionHeading(doc, y, "Location (GPS)");
  y = ensureProfileSpace(doc, y, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(PDF_PROFILE_FONT.body);
  doc.setTextColor(...PDF_PROFILE.text);
  doc.text(formatCoordinates(shop.lat, shop.lng), PDF_LAYOUT.marginX, y);
  y += 5;

  const maps = getMapsUrl(shop.lat, shop.lng);
  if (maps) {
    doc.setFontSize(PDF_PROFILE_FONT.small);
    doc.setTextColor(...PDF_PROFILE.accent);
    const mapLines = doc.splitTextToSize(`Open in Google Maps: ${maps}`, getContentWidth(doc));
    doc.text(mapLines, PDF_LAYOUT.marginX, y);
    y += mapLines.length * 4 + 4;
  }

  return y;
}

/** Layman-friendly single-shop PDF — clean invoice-style layout */
export function renderShopProfilePdf(doc: jsPDF, data: ShopProfilePdfData): void {
  const {
    shop,
    photos = [],
    distributor = null,
    assignedStaff = [],
    distributorHistory = [],
    shopStaffHistory = [],
  } = data;

  const orderBookers = assignedStaff
    .filter((s) => isOrderBookerRole(s.role))
    .sort((a, b) => a.name.localeCompare(b.name));
  const salesmen = assignedStaff
    .filter((s) => isSalesmanRole(s.role))
    .sort((a, b) => a.name.localeCompare(b.name));

  const areaLabel = [shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ") || "—";
  const shopTitle = shop.name?.trim() || "Unnamed shop";

  let y = PDF_LAYOUT.marginTop + 4;

  y = drawProfileHero(doc, y, "SHOP PROFILE", shopTitle);
  y = drawProfileMetaRow(doc, y, [
    { label: "Shop type", value: shop.category ? `Category ${shop.category}` : "—" },
    { label: "Area", value: areaLabel },
    { label: "Report date", value: pdfTimestamp() },
  ]);
  y = drawProfileRule(doc, y);

  y = drawTwoColumnParties(doc, y, shop, distributor);
  y = drawProfileRule(doc, y);

  if (photos.length > 0) {
    y = drawProfileSectionHeading(doc, y, `Shop photos (${photos.length})`);
    y = drawShopPhotosRow(doc, y, photos, { thumbHeightMm: 36 });
    y = drawProfileRule(doc, y);
  }

  y = renderPeopleTable(
    doc,
    y,
    "Order bookers — who visits & takes orders",
    orderBookers,
    "No order booker is assigned to this shop yet."
  );

  y = renderPeopleTable(
    doc,
    y,
    "Salesmen — who delivers stock",
    salesmen,
    "No salesman is assigned to this shop yet."
  );

  y = drawLocationSection(doc, y, shop);

  y = renderHistoryTable(
    doc,
    y,
    "Past distributors",
    ["Distributor", "From", "Until"],
    distributorHistory.map((h) => [
      h.distributor_name?.trim() || "—",
      formatDate(h.assigned_at),
      h.removed_at ? formatDate(h.removed_at) : "Current",
    ])
  );

  y = renderHistoryTable(
    doc,
    y,
    "Team change history",
    ["Name", "Role", "What changed", "Date"],
    shopStaffHistory.map((h) => [
      h.staff_name,
      h.staff_role,
      h.event === "assigned" ? "Added to shop" : "Removed from shop",
      formatDate(h.recorded_at),
    ])
  );

  drawProfileClosing(doc, y);
}
