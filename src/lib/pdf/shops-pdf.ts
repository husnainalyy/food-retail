import {
  createReportDoc,
  drawInfoBox2Col,
  drawParagraph,
  drawReportHeader,
  drawSectionTitle,
  drawSummaryKpis,
  installPageFooter,
  saveReport,
} from "@/lib/pdf/document";
import {
  dash,
  formatDistributorDetailColumns,
  formatDistributorHistoryLines,
  formatShopArea,
  formatShopDetailColumns,
  formatShopStaffHistoryLines,
  formatStaffDetailColumns,
  roleLabel,
} from "@/lib/pdf/format";
import { drawShopPhotosRow, type PdfImageData } from "@/lib/pdf/images";
import { renderDetailTable, renderSimpleTable } from "@/lib/pdf/table";
import type { DistributorRow } from "@/lib/queries/distributors";
import { isOrderBookerRole, isSalesmanRole } from "@/lib/staff-utils";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { getShopOrderBookers, getShopSalesmen } from "@/lib/shop-staff-utils";
import type {
  DistributorHistoryRow,
  ShopListItem,
  ShopStaffHistoryRow,
} from "@/lib/queries/shops";
import { formatPhone } from "@/lib/utils";

const DIRECTORY_HEAD = ["#", "Shop", "Shopkeeper", "Cat.", "Phone", "Area", "Distributor"];
const DIRECTORY_WEIGHTS = [4, 20, 17, 5, 14, 18, 22];

function shopListKpis(shops: ShopListItem[]) {
  const withOb = shops.filter((s) => getShopOrderBookers(s.assigned_staff ?? []).length > 0).length;
  const withSm = shops.filter((s) => getShopSalesmen(s.assigned_staff ?? []).length > 0).length;
  const areas = new Set(shops.map((s) => s.area?.name).filter(Boolean)).size;
  return [
    { label: "Shops", value: String(shops.length) },
    { label: "With OB", value: String(withOb) },
    { label: "With SM", value: String(withSm) },
    { label: "Areas", value: String(areas) },
  ];
}

function staffForRole(
  staff: StaffWithDistributor[],
  roleFilter: (role: StaffWithDistributor["role"]) => boolean
): StaffWithDistributor[] {
  return staff.filter((s) => roleFilter(s.role)).sort((a, b) => a.name.localeCompare(b.name));
}

function renderStaffGroup(
  doc: ReturnType<typeof createReportDoc>,
  startY: number,
  title: string,
  members: StaffWithDistributor[],
  emptyMessage: string
): number {
  const y = drawSectionTitle(doc, startY, title);

  if (members.length === 0) {
    return drawParagraph(doc, y, emptyMessage);
  }

  return renderDetailTable(doc, {
    startY: y,
    head: ["Name", "Role", "Phone", "City"],
    columnWeights: [26, 18, 22, 34],
    rows: members.map((s) => ({
      cells: [s.name, roleLabel(s.role), formatPhone(s.phone), dash(s.city)],
      detail: formatStaffDetailColumns(s),
    })),
  });
}

export type ShopPdfPhotos = Record<string, PdfImageData[]>;

export async function exportAllShopsPdf(
  shops: ShopListItem[],
  photosByShopId: ShopPdfPhotos = {},
  filterNote?: string
): Promise<void> {
  const doc = createReportDoc("landscape");
  let y = drawReportHeader(doc, {
    title: "Shop Directory",
    subtitle: "Retail outlet register",
    recordCount: shops.length,
    filterNote,
  });

  y = drawSummaryKpis(doc, y, shopListKpis(shops));

  for (let i = 0; i < shops.length; i++) {
    const shop = shops[i];
    const shopPhotos = photosByShopId[shop.id] ?? [];

    y = renderDetailTable(doc, {
      startY: y,
      head: DIRECTORY_HEAD,
      showHead: i === 0,
      columnWeights: DIRECTORY_WEIGHTS,
      rows: [
        {
          cells: [
            String(i + 1),
            dash(shop.name),
            dash(shop.shopkeeper_name),
            dash(shop.category),
            formatPhone(shop.phone),
            formatShopArea(shop),
            dash(shop.distributor?.name),
          ],
          detail: formatShopDetailColumns(shop),
        },
      ],
    });

    if (shopPhotos.length > 0) {
      y = drawShopPhotosRow(doc, y, shopPhotos, {
        label: "Photos",
        thumbHeightMm: 20,
      });
    }
  }

  installPageFooter(doc);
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
  const {
    shop,
    photos = [],
    distributor = null,
    assignedStaff = [],
    distributorRoster = [],
    distributorHistory = [],
    shopStaffHistory = [],
  } = data;

  const doc = createReportDoc("landscape");
  const orderBookers = staffForRole(assignedStaff, isOrderBookerRole);
  const salesmen = staffForRole(assignedStaff, isSalesmanRole);
  const assignedIds = new Set(assignedStaff.map((s) => s.id));
  const otherOnDistributor = distributorRoster.filter((s) => !assignedIds.has(s.id));

  let y = drawReportHeader(doc, {
    title: "Shop Profile",
    subtitle: dash(shop.name),
    recordCount: 1,
  });

  y = drawSummaryKpis(doc, y, [
    { label: "Category", value: dash(shop.category) },
    { label: "Area", value: formatShopArea(shop) },
    { label: "Distributor", value: distributor?.name ?? dash(shop.distributor?.name) },
    {
      label: "Assigned team",
      value: assignedStaff.length ? String(assignedStaff.length) : "—",
    },
  ]);

  y = renderDetailTable(doc, {
    startY: y,
    head: ["Shop", "Shopkeeper", "Category", "Phone", "Area", "Sub-area"],
    columnWeights: [20, 16, 8, 14, 22, 20],
    rows: [
      {
        cells: [
          dash(shop.name),
          dash(shop.shopkeeper_name),
          dash(shop.category),
          formatPhone(shop.phone),
          dash(shop.area?.name),
          dash(shop.sub_area?.name),
        ],
        detail: formatShopDetailColumns(shop, { includeCoverage: false }),
      },
    ],
  });

  if (photos.length > 0) {
    y = drawSectionTitle(doc, y, `Photos (${photos.length})`);
    y = drawShopPhotosRow(doc, y, photos, { thumbHeightMm: 32 });
  }

  y = drawSectionTitle(doc, y, "Distributor");
  if (distributor) {
    y = renderDetailTable(doc, {
      startY: y,
      head: ["Distributor", "Contact", "Phone", "City"],
      columnWeights: [28, 22, 20, 30],
      rows: [
        {
          cells: [
            distributor.name,
            dash(distributor.contact_person),
            formatPhone(distributor.phone),
            dash(distributor.city),
          ],
          detail: formatDistributorDetailColumns(distributor),
        },
      ],
    });
  } else {
    y = drawParagraph(
      doc,
      y,
      shop.distributor?.name
        ? `Distributor "${shop.distributor.name}" is linked but full details could not be loaded.`
        : "No distributor assigned to this shop."
    );
  }

  y = renderStaffGroup(
    doc,
    y,
    `Assigned order bookers (${orderBookers.length})`,
    orderBookers,
    "No order bookers assigned to this shop. Edit the shop to assign OBs from the distributor team."
  );

  y = renderStaffGroup(
    doc,
    y,
    `Assigned salesmen (${salesmen.length})`,
    salesmen,
    "No salesmen assigned to this shop. Edit the shop to assign salesmen from the distributor team."
  );

  if (distributor && otherOnDistributor.length > 0) {
    y = drawSectionTitle(
      doc,
      y,
      `Other staff on ${distributor.name} (${otherOnDistributor.length})`
    );
    y = renderSimpleTable(doc, {
      startY: y,
      head: ["Name", "Role", "Phone", "City"],
      columnWeights: [28, 18, 22, 32],
      body: otherOnDistributor.map((s) => [
        s.name,
        roleLabel(s.role),
        formatPhone(s.phone),
        dash(s.city),
      ]),
    });
    y = drawParagraph(
      doc,
      y,
      "These team members belong to the same distributor but are not assigned to this shop."
    );
  }

  if (distributorHistory.length > 0 || shopStaffHistory.length > 0) {
    if (distributorHistory.length > 0) {
      y = drawSectionTitle(doc, y, "Distributor assignment history");
      y = renderSimpleTable(doc, {
        startY: y,
        head: ["Distributor", "From", "To"],
        columnWeights: [40, 30, 30],
        body: distributorHistory.map((h) => [
          dash(h.distributor_name),
          new Date(h.assigned_at).toLocaleDateString("en-PK"),
          h.removed_at ? new Date(h.removed_at).toLocaleDateString("en-PK") : "Current",
        ]),
      });
    }

    if (shopStaffHistory.length > 0) {
      y = drawSectionTitle(doc, y, "Order booker & salesman history");
      renderSimpleTable(doc, {
        startY: y,
        head: ["Name", "Role", "Event", "Date"],
        columnWeights: [32, 22, 18, 28],
        body: shopStaffHistory.map((h) => [
          h.staff_name,
          h.staff_role,
          h.event === "assigned" ? "Added" : "Removed",
          new Date(h.recorded_at).toLocaleDateString("en-PK"),
        ]),
      });
    }
  } else {
    drawInfoBox2Col(
      doc,
      y,
      "Assignment history",
      formatDistributorHistoryLines([]),
      formatShopStaffHistoryLines([])
    );
  }

  installPageFooter(doc);
  const slug = shop.name?.trim() ? `shop-${shop.name}` : `shop-${shop.id.slice(0, 8)}`;
  saveReport(doc, slug);
}
