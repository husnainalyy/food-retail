import { getStaffDistributorDisplay } from "@/lib/staff-utils";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import type { StaffRole } from "@/types/database";

export type TeamView = "all" | "distributors" | "staff";
export type TeamSort =
  | "name-asc"
  | "name-desc"
  | "newest"
  | "oldest"
  | "staff-desc"
  | "staff-asc";

export type TeamStaffLink = "all" | "with-staff" | "no-staff";

export type TeamFilters = {
  search: string;
  view: TeamView;
  sort: TeamSort;
  staffRole: StaffRole | null;
  distributorId: string | null;
  city: string | null;
  staffLink: TeamStaffLink;
};

export const emptyTeamFilters: TeamFilters = {
  search: "",
  view: "all",
  sort: "name-asc",
  staffRole: null,
  distributorId: null,
  city: null,
  staffLink: "all",
};

export const UNASSIGNED_DISTRIBUTOR = "__unassigned__";

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function matchesSearch(haystack: string, query: string) {
  if (!query) return true;
  return haystack.toLowerCase().includes(query);
}

export function distributorSearchText(d: DistributorRow): string {
  return [
    d.name,
    d.contact_person,
    d.phone,
    d.phone_secondary,
    d.email,
    d.address,
    d.city,
    d.notes,
  ]
    .filter(Boolean)
    .join(" ");
}

export function staffSearchText(s: StaffWithDistributor): string {
  const dist = getStaffDistributorDisplay(s);
  const distName =
    dist.kind === "active" || dist.kind === "deleted" ? dist.name : "";
  return [
    s.name,
    s.phone,
    s.phone_secondary,
    s.email,
    s.address,
    s.city,
    s.cnic,
    s.emergency_contact,
    s.emergency_phone,
    s.notes,
    distName,
    s.former_distributor_name,
  ]
    .filter(Boolean)
    .join(" ");
}

export function getUniqueCities(
  distributors: DistributorRow[],
  staff: StaffWithDistributor[]
): string[] {
  const set = new Set<string>();
  for (const d of distributors) {
    if (d.city?.trim()) set.add(d.city.trim());
  }
  for (const s of staff) {
    if (s.city?.trim()) set.add(s.city.trim());
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

function sortByName<T extends { name: string }>(items: T[], desc: boolean) {
  return [...items].sort((a, b) => {
    const cmp = a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    return desc ? -cmp : cmp;
  });
}

function sortByDate<T extends { created_at: string }>(items: T[], desc: boolean) {
  return [...items].sort((a, b) => {
    const ta = new Date(a.created_at).getTime();
    const tb = new Date(b.created_at).getTime();
    return desc ? tb - ta : ta - tb;
  });
}

export function filterDistributors(
  distributors: DistributorRow[],
  staff: StaffWithDistributor[],
  filters: TeamFilters
): DistributorRow[] {
  const q = normalize(filters.search);
  let list = distributors.filter((d) => {
    if (q && !matchesSearch(distributorSearchText(d), q)) return false;
    if (filters.city && d.city?.trim() !== filters.city) return false;

    const count = staff.filter((s) => s.distributor_id === d.id).length;
    if (filters.staffLink === "with-staff" && count === 0) return false;
    if (filters.staffLink === "no-staff" && count > 0) return false;

    if (filters.distributorId && filters.distributorId !== UNASSIGNED_DISTRIBUTOR) {
      if (d.id !== filters.distributorId) return false;
    }

    return true;
  });

  switch (filters.sort) {
    case "name-desc":
      list = sortByName(list, true);
      break;
    case "newest":
      list = sortByDate(list, true);
      break;
    case "oldest":
      list = sortByDate(list, false);
      break;
    case "staff-desc":
      list = [...list].sort((a, b) => {
        const ca = staff.filter((s) => s.distributor_id === a.id).length;
        const cb = staff.filter((s) => s.distributor_id === b.id).length;
        return cb - ca || a.name.localeCompare(b.name);
      });
      break;
    case "staff-asc":
      list = [...list].sort((a, b) => {
        const ca = staff.filter((s) => s.distributor_id === a.id).length;
        const cb = staff.filter((s) => s.distributor_id === b.id).length;
        return ca - cb || a.name.localeCompare(b.name);
      });
      break;
    case "name-asc":
    default:
      list = sortByName(list, false);
  }

  return list;
}

export function filterStaff(
  staff: StaffWithDistributor[],
  filters: TeamFilters
): StaffWithDistributor[] {
  const q = normalize(filters.search);
  let list = staff.filter((s) => {
    if (q && !matchesSearch(staffSearchText(s), q)) return false;
    if (filters.city && s.city?.trim() !== filters.city) return false;
    if (filters.staffRole && s.role !== filters.staffRole) return false;

    if (filters.distributorId === UNASSIGNED_DISTRIBUTOR) {
      if (s.distributor_id) return false;
    } else if (filters.distributorId) {
      if (s.distributor_id !== filters.distributorId) return false;
    }

    return true;
  });

  switch (filters.sort) {
    case "name-desc":
      list = sortByName(list, true);
      break;
    case "newest":
      list = sortByDate(list, true);
      break;
    case "oldest":
      list = sortByDate(list, false);
      break;
    case "staff-desc":
    case "staff-asc":
      list = sortByName(list, filters.sort === "staff-desc");
      break;
    case "name-asc":
    default:
      list = sortByName(list, false);
  }

  return list;
}

export function hasActiveTeamFilters(filters: TeamFilters): boolean {
  return countActiveTeamFilters(filters) > 0;
}

export function countActiveTeamFilters(filters: TeamFilters): number {
  let n = 0;
  if (filters.search.trim()) n += 1;
  if (filters.view !== "all") n += 1;
  if (filters.sort !== "name-asc") n += 1;
  if (filters.staffRole) n += 1;
  if (filters.distributorId) n += 1;
  if (filters.city) n += 1;
  if (filters.staffLink !== "all") n += 1;
  return n;
}
