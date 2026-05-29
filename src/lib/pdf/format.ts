import { STAFF_ROLES } from "@/lib/constants";
import { getShopOrderBookers, getShopSalesmen } from "@/lib/shop-staff-utils";
import type { DistributorRow } from "@/lib/queries/distributors";
import type {
  DistributorHistoryRow,
  ShopListItem,
  ShopStaffHistoryRow,
} from "@/lib/queries/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import type { StaffRole } from "@/types/database";
import { formatCoordinates, formatDate, formatPhone, getMapsUrl } from "@/lib/utils";

/** Table cells — empty values show as em dash */
export function dash(value?: string | null): string {
  const t = value?.trim();
  return t ? t : "—";
}

export function roleLabel(role: StaffRole): string {
  return STAFF_ROLES.find((r) => r.value === role)?.label ?? role;
}

export function joinLines(lines: (string | null | undefined)[], sep = "  ·  "): string {
  return lines.filter(Boolean).join(sep);
}

function hasText(value?: string | null): boolean {
  return Boolean(value?.trim());
}

/** Detail block line — omitted when value is empty */
export function detailLine(label: string, value?: string | null): string | null {
  if (!hasText(value)) return null;
  return `${label}: ${value!.trim()}`;
}

export function detailLinePhone(label: string, phone?: string | null): string | null {
  if (!hasText(phone)) return null;
  return `${label}: ${formatPhone(phone)}`;
}

function detailLineEmergency(
  contact?: string | null,
  phone?: string | null
): string | null {
  const parts = [
    contact?.trim(),
    hasText(phone) ? formatPhone(phone) : null,
  ].filter(Boolean) as string[];
  if (parts.length === 0) return null;
  return `Emergency: ${parts.join(" · ")}`;
}

function joinDetailLines(lines: (string | null | undefined)[]): string {
  const text = lines.filter((l): l is string => Boolean(l)).join("\n");
  return text || " ";
}

function toDetailColumns(
  leftLines: (string | null | undefined)[],
  rightLines: (string | null | undefined)[]
): DetailColumns {
  return {
    left: joinDetailLines(leftLines),
    right: joinDetailLines(rightLines),
  };
}

/** Two-column detail block for PDF tables */
export type DetailColumns = { left: string; right: string };

function bulletNames(label: string, names: string[]): string | null {
  if (!names.length) return null;
  return `${label}:\n${names.map((n) => `• ${n}`).join("\n")}`;
}

export type ShopDetailColumnOptions = {
  /** Include distributor name and OB/SM lists (default true) */
  includeCoverage?: boolean;
};

export function formatShopDetailColumns(
  shop: ShopListItem,
  options: ShopDetailColumnOptions = {}
): DetailColumns {
  const includeCoverage = options.includeCoverage !== false;
  const maps = getMapsUrl(shop.lat, shop.lng);

  const leftLines: (string | null)[] = [
    detailLine("Shopkeeper", shop.shopkeeper_name),
    detailLine("Address", shop.address),
    detailLine("Hint", shop.hint),
    includeCoverage && hasText(shop.distributor?.name)
      ? `Distributor: ${shop.distributor!.name.trim()}`
      : null,
    `Recorded: ${formatDate(shop.created_at)}`,
  ];

  const rightLines: (string | null)[] = [];

  if (includeCoverage) {
    const ob = getShopOrderBookers(shop.assigned_staff ?? []).map((s) => s.name);
    const sm = getShopSalesmen(shop.assigned_staff ?? []).map((s) => s.name);
    rightLines.push(bulletNames("Order bookers", ob), bulletNames("Salesmen", sm));
  }

  if (shop.lat != null && shop.lng != null) {
    rightLines.push(`GPS: ${formatCoordinates(shop.lat, shop.lng)}`);
  }
  if (maps) {
    rightLines.push(`Maps:\n${maps}`);
  }

  return toDetailColumns(leftLines, rightLines);
}

export function formatShopArea(shop: ShopListItem): string {
  return [shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ") || "—";
}

export function formatShopTeam(shop: ShopListItem): { ob: string; sm: string } {
  const ob = getShopOrderBookers(shop.assigned_staff ?? []);
  const sm = getShopSalesmen(shop.assigned_staff ?? []);
  return {
    ob: ob.length ? ob.map((s) => s.name).join(", ") : "—",
    sm: sm.length ? sm.map((s) => s.name).join(", ") : "—",
  };
}

export function formatShopDetailBlock(shop: ShopListItem): string {
  const { left, right } = formatShopDetailColumns(shop);
  return `${left}\n\n${right}`;
}

export function formatDistributorDetailBlock(d: DistributorRow): string {
  const { left, right } = formatDistributorDetailColumns(d);
  return `${left}\n\n${right}`;
}

export function formatDistributorDetailColumns(d: DistributorRow): DetailColumns {
  return toDetailColumns(
    [
      detailLine("Contact", d.contact_person),
      detailLinePhone("Phone", d.phone),
      detailLine("Email", d.email),
      detailLine("City", d.city),
    ],
    [
      detailLinePhone("Secondary", d.phone_secondary),
      detailLine("Address", d.address),
      detailLine("Notes", d.notes),
      `Added: ${formatDate(d.created_at)}`,
    ]
  );
}

export function formatStaffDetailBlock(s: StaffWithDistributor): string {
  const { left, right } = formatStaffDetailColumns(s);
  return `${left}\n\n${right}`;
}

export function formatStaffDetailColumns(s: StaffWithDistributor): DetailColumns {
  const distributorLine = hasText(s.distributor?.name)
    ? `Distributor: ${s.distributor!.name}`
    : hasText(s.former_distributor_name)
      ? `Distributor: ${s.former_distributor_name!.trim()} (former)`
      : null;

  return toDetailColumns(
    [
      `Role: ${roleLabel(s.role)}`,
      distributorLine,
      detailLinePhone("Phone", s.phone),
      detailLine("Email", s.email),
      detailLine("City", s.city),
    ],
    [
      detailLinePhone("Secondary", s.phone_secondary),
      detailLine("Address", s.address),
      detailLine("CNIC", s.cnic),
      detailLineEmergency(s.emergency_contact, s.emergency_phone),
      detailLine("Notes", s.notes),
      `Added: ${formatDate(s.created_at)}`,
    ]
  );
}

export function formatDistributorHistoryLines(
  history: DistributorHistoryRow[]
): string {
  if (!history.length) return "No distributor changes recorded.";
  return history
    .map(
      (h) =>
        `• ${dash(h.distributor_name)} — ${formatDate(h.assigned_at)} → ${
          h.removed_at ? formatDate(h.removed_at) : "Current"
        }`
    )
    .join("\n");
}

export function formatShopStaffHistoryLines(history: ShopStaffHistoryRow[]): string {
  if (!history.length) return "No order booker / salesman changes recorded.";
  return history
    .map(
      (h) =>
        `• ${h.staff_name} (${h.staff_role}) — ${h.event === "assigned" ? "Added" : "Removed"} — ${formatDate(h.recorded_at)}`
    )
    .join("\n");
}

export function pdfFileDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date());
}

export function pdfTimestamp(): string {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
}
