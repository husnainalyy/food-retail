import {
  createReportDoc,
  drawReportHeader,
  drawSectionTitle,
  drawSummaryKpis,
  installPageFooter,
  saveReport,
} from "@/lib/pdf/document";
import {
  dash,
  formatDistributorDetailColumns,
  formatShopArea,
  formatShopDetailColumns,
  formatStaffDetailColumns,
  roleLabel,
} from "@/lib/pdf/format";
import { renderDetailTable, renderSimpleTable } from "@/lib/pdf/table";
import type { DistributorRow, DistributorShopHistoryRow } from "@/lib/queries/distributors";
import type { ShopListItem } from "@/lib/queries/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { formatPhone } from "@/lib/utils";

export function exportAllDistributorsPdf(
  distributors: DistributorRow[],
  staff: StaffWithDistributor[],
  filterNote?: string
): void {
  const doc = createReportDoc("landscape");
  let y = drawReportHeader(doc, {
    title: "Distributor Directory",
    subtitle: "Partner & route register",
    recordCount: distributors.length,
    filterNote,
  });

  const totalStaff = staff.filter((s) =>
    distributors.some((d) => d.id === s.distributor_id)
  ).length;
  const cities = new Set(distributors.map((d) => d.city).filter(Boolean)).size;

  y = drawSummaryKpis(doc, y, [
    { label: "Distributors", value: String(distributors.length) },
    { label: "Field staff", value: String(totalStaff) },
    { label: "Cities", value: String(cities) },
    {
      label: "Avg staff / dist.",
      value:
        distributors.length > 0
          ? (totalStaff / distributors.length).toFixed(1)
          : "—",
    },
  ]);

  renderDetailTable(doc, {
    startY: y,
    head: ["#", "Distributor", "City", "Phone", "Staff", "Contact"],
    columnWeights: [4, 24, 14, 16, 8, 34],
    rows: distributors.map((d, i) => {
      const teamCount = staff.filter((s) => s.distributor_id === d.id).length;
      return {
        cells: [
          String(i + 1),
          d.name,
          dash(d.city),
          formatPhone(d.phone),
          String(teamCount),
          dash(d.contact_person),
        ],
        detail: formatDistributorDetailColumns(d),
      };
    }),
  });

  installPageFooter(doc);
  saveReport(doc, "distributors-directory");
}

export type DistributorDetailPdfData = {
  distributor: DistributorRow;
  staff: StaffWithDistributor[];
  shops: ShopListItem[];
  history: DistributorShopHistoryRow[];
};

export function exportDistributorPdf(data: DistributorDetailPdfData): void {
  const { distributor, staff, shops, history } = data;
  const doc = createReportDoc("landscape");

  let y = drawReportHeader(doc, {
    title: "Distributor Profile",
    subtitle: distributor.name,
    recordCount: 1,
  });

  y = drawSummaryKpis(doc, y, [
    { label: "City", value: dash(distributor.city) },
    { label: "Field staff", value: String(staff.length) },
    { label: "Shops", value: String(shops.length) },
    { label: "Contact", value: dash(distributor.contact_person) },
  ]);

  y = renderDetailTable(doc, {
    startY: y,
    head: ["Distributor", "City", "Phone", "Contact"],
    columnWeights: [28, 16, 22, 34],
    rows: [
      {
        cells: [
          distributor.name,
          dash(distributor.city),
          formatPhone(distributor.phone),
          dash(distributor.contact_person),
        ],
        detail: formatDistributorDetailColumns(distributor),
      },
    ],
  });

  y = drawSectionTitle(doc, y, `Field staff (${staff.length})`);
  if (staff.length === 0) {
    y = renderDetailTable(doc, {
      startY: y,
      head: ["Name", "Role", "Phone"],
      columnWeights: [40, 25, 35],
      rows: [
        {
          cells: ["—", "—", "—"],
          detail: "No staff assigned to this distributor.",
        },
      ],
    });
  } else {
    y = renderDetailTable(doc, {
      startY: y,
      head: ["Name", "Role", "Phone", "City"],
      columnWeights: [28, 18, 22, 32],
      rows: staff.map((s) => ({
        cells: [s.name, roleLabel(s.role), formatPhone(s.phone), dash(s.city)],
        detail: formatStaffDetailColumns(s),
      })),
    });
  }

  y = drawSectionTitle(doc, y, `Assigned shops (${shops.length})`);
  if (shops.length === 0) {
    y = renderDetailTable(doc, {
      startY: y,
      head: ["Shop", "Area", "Phone"],
      columnWeights: [40, 30, 30],
      rows: [{ cells: ["—", "—", "—"], detail: "No shops on this route." }],
    });
  } else {
    y = renderDetailTable(doc, {
      startY: y,
      head: ["Shop", "Category", "Phone", "Area"],
      columnWeights: [28, 10, 22, 40],
      rows: shops.map((shop) => ({
        cells: [
          dash(shop.name),
          dash(shop.category),
          formatPhone(shop.phone),
          formatShopArea(shop),
        ],
        detail: formatShopDetailColumns(shop),
      })),
    });
  }

  if (history.length > 0) {
    const hy = drawSectionTitle(doc, y, "Shop assignment history");
    renderSimpleTable(doc, {
      startY: hy,
      head: ["Shop", "Assigned", "Removed"],
      columnWeights: [44, 28, 28],
      body: history.map((h) => [
        dash(h.shop?.name),
        new Date(h.assigned_at).toLocaleDateString("en-PK"),
        h.removed_at ? new Date(h.removed_at).toLocaleDateString("en-PK") : "Current",
      ]),
    });
  }

  installPageFooter(doc);
  saveReport(doc, `distributor-${distributor.name}`);
}
