export type AreaFormData = {
  name?: string | null;
  code?: string | null;
  city?: string | null;
  region?: string | null;
  description?: string | null;
  notes?: string | null;
};

export type SubAreaFormData = {
  name?: string | null;
  area_id?: string | null;
  description?: string | null;
  landmark?: string | null;
  notes?: string | null;
};

export function trimOrNull(value?: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
