import type { AreaWithSubAreas } from "@/lib/queries/areas";

export type AreaSort = "name-asc" | "name-desc" | "newest" | "oldest" | "sub-desc" | "sub-asc";
export type SubAreaFilter = "all" | "with-sub" | "no-sub";

export type AreaFilters = {
  search: string;
  sort: AreaSort;
  city: string | null;
  region: string | null;
  subAreaFilter: SubAreaFilter;
};

export const emptyAreaFilters: AreaFilters = {
  search: "",
  sort: "name-asc",
  city: null,
  region: null,
  subAreaFilter: "all",
};

function normalize(s: string) {
  return s.trim().toLowerCase();
}

export function areaSearchText(area: AreaWithSubAreas): string {
  const subText = area.sub_areas
    .map((s) => [s.name, s.description, s.landmark, s.notes].filter(Boolean).join(" "))
    .join(" ");
  return [
    area.name,
    area.code,
    area.city,
    area.region,
    area.description,
    area.notes,
    subText,
  ]
    .filter(Boolean)
    .join(" ");
}

export function getUniqueAreaCities(areas: AreaWithSubAreas[]): string[] {
  const set = new Set<string>();
  for (const a of areas) {
    if (a.city?.trim()) set.add(a.city.trim());
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getUniqueAreaRegions(areas: AreaWithSubAreas[]): string[] {
  const set = new Set<string>();
  for (const a of areas) {
    if (a.region?.trim()) set.add(a.region.trim());
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function countActiveAreaFilters(filters: AreaFilters): number {
  let n = 0;
  if (filters.search.trim()) n += 1;
  if (filters.sort !== "name-asc") n += 1;
  if (filters.city) n += 1;
  if (filters.region) n += 1;
  if (filters.subAreaFilter !== "all") n += 1;
  return n;
}

export function hasActiveAreaFilters(filters: AreaFilters): boolean {
  return countActiveAreaFilters(filters) > 0;
}

export function filterAreas(
  areas: AreaWithSubAreas[],
  filters: AreaFilters
): AreaWithSubAreas[] {
  const q = normalize(filters.search);
  let list = areas.filter((area) => {
    if (q && !areaSearchText(area).toLowerCase().includes(q)) return false;
    if (filters.city && area.city?.trim() !== filters.city) return false;
    if (filters.region && area.region?.trim() !== filters.region) return false;
    const subCount = area.sub_areas.length;
    if (filters.subAreaFilter === "with-sub" && subCount === 0) return false;
    if (filters.subAreaFilter === "no-sub" && subCount > 0) return false;
    return true;
  });

  switch (filters.sort) {
    case "name-desc":
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "newest":
      list = [...list].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      break;
    case "oldest":
      list = [...list].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      break;
    case "sub-desc":
      list = [...list].sort(
        (a, b) => b.sub_areas.length - a.sub_areas.length || a.name.localeCompare(b.name)
      );
      break;
    case "sub-asc":
      list = [...list].sort(
        (a, b) => a.sub_areas.length - b.sub_areas.length || a.name.localeCompare(b.name)
      );
      break;
    case "name-asc":
    default:
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  }

  return list;
}
