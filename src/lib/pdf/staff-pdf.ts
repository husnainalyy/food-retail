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
  formatShopArea,
  formatShopDetailColumns,
  formatStaffDetailColumns,
  roleLabel,
} from "@/lib/pdf/format";
import { renderDetailTable } from "@/lib/pdf/table";
import type { ShopListItem } from "@/lib/queries/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { isOrderBookerRole, isSalesmanRole } from "@/lib/staff-utils";
import { formatPhone } from "@/lib/utils";

function staffListKpis(staff: StaffWithDistributor[]) {
  const distributors = new Set(
    staff.map((s) => s.distributor_id ?? s.former_distributor_name).filter(Boolean)
  ).size;
  const ob = staff.filter((s) => isOrderBookerRole(s.role)).length;
  const sm = staff.filter((s) => isSalesmanRole(s.role)).length;
  return [
    { label: "Staff", value: String(staff.length) },
    { label: "Order bookers", value: String(ob) },
    { label: "Salesmen", value: String(sm) },
    { label: "Distributors", value: String(distributors) },
  ];
}

function exportStaffListPdf(
  staff: StaffWithDistributor[],
  title: string,
  subtitle: string,
  slug: string,
  filterNote?: string
): void {
  const doc = createReportDoc("landscape");
  let y = drawReportHeader(doc, {
    title,
    subtitle,
    recordCount: staff.length,
    filterNote,
  });

  y = drawSummaryKpis(doc, y, staffListKpis(staff));

  renderDetailTable(doc, {
    startY: y,
    head: ["#", "Name", "Role", "Distributor", "Phone", "City"],
    columnWeights: [4, 22, 14, 24, 16, 20],
    rows: staff.map((s, i) => ({
      cells: [
        String(i + 1),
        s.name,
        roleLabel(s.role),
        s.distributor?.name ?? dash(s.former_distributor_name),
        formatPhone(s.phone),
        dash(s.city),
      ],
      detail: formatStaffDetailColumns(s),
    })),
  });

  installPageFooter(doc);
  saveReport(doc, slug);
}

export function exportAllStaffPdf(staff: StaffWithDistributor[], filterNote?: string): void {
  exportStaffListPdf(staff, "Team Directory", "All field staff", "team-directory", filterNote);
}

export function exportOrderBookersPdf(
  staff: StaffWithDistributor[],
  filterNote?: string
): void {
  const obs = staff.filter((s) => isOrderBookerRole(s.role));
  exportStaffListPdf(
    obs,
    "Order Bookers",
    "OB & dual-role staff",
    "order-bookers",
    filterNote
  );
}

export function exportSalesmenPdf(staff: StaffWithDistributor[], filterNote?: string): void {
  const sms = staff.filter((s) => isSalesmanRole(s.role));
  exportStaffListPdf(sms, "Salesmen", "SM & dual-role staff", "salesmen", filterNote);
}

export type StaffDetailPdfData = {
  member: StaffWithDistributor;
  shops: ShopListItem[];
};

export function exportStaffPdf(data: StaffDetailPdfData): void {
  const { member, shops } = data;
  const doc = createReportDoc("landscape");

  let y = drawReportHeader(doc, {
    title: "Staff Profile",
    subtitle: member.name,
    recordCount: 1,
  });

  y = drawSummaryKpis(doc, y, [
    { label: "Role", value: roleLabel(member.role) },
    {
      label: "Distributor",
      value: member.distributor?.name ?? dash(member.former_distributor_name),
    },
    { label: "Shops on route", value: String(shops.length) },
    { label: "City", value: dash(member.city) },
  ]);

  y = renderDetailTable(doc, {
    startY: y,
    head: ["Name", "Role", "Distributor", "Phone"],
    columnWeights: [26, 16, 30, 28],
    rows: [
      {
        cells: [
          member.name,
          roleLabel(member.role),
          member.distributor?.name ?? dash(member.former_distributor_name),
          formatPhone(member.phone),
        ],
        detail: formatStaffDetailColumns(member),
      },
    ],
  });

  y = drawSectionTitle(doc, y, `Shops on route (${shops.length})`);
  if (shops.length === 0) {
    renderDetailTable(doc, {
      startY: y,
      head: ["Shop", "Area", "Phone"],
      columnWeights: [40, 30, 30],
      rows: [{ cells: ["—", "—", "—"], detail: "No shops linked via distributor." }],
    });
  } else {
    renderDetailTable(doc, {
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

  installPageFooter(doc);
  saveReport(doc, `staff-${member.name}`);
}
