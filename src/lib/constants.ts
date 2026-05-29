import type { ShopCategory, StaffRole } from "@/types/database";

export const SHOP_PHOTOS_BUCKET = "shop-photos";
export const TEAM_PHOTOS_BUCKET = "team-photos";

export const SHOP_CATEGORIES: { value: ShopCategory; label: string }[] = [
  { value: "A", label: "A" },
  { value: "A+", label: "A+" },
  { value: "B", label: "B" },
  { value: "B+", label: "B+" },
];

export const STAFF_ROLES: { value: StaffRole; label: string }[] = [
  { value: "OB", label: "Order Booker" },
  { value: "SM", label: "Salesman" },
  { value: "Both", label: "Both (OB & SM)" },
];

export const QUERY_TIMEOUT_MS = 10_000;
