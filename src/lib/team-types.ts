export type DistributorFormData = {
  name?: string | null;
  phone?: string | null;
  phone_secondary?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  contact_person?: string | null;
  notes?: string | null;
};

export type StaffFormData = {
  name?: string | null;
  role?: string | null;
  distributor_id?: string | null;
  phone?: string | null;
  phone_secondary?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  cnic?: string | null;
  emergency_contact?: string | null;
  emergency_phone?: string | null;
  notes?: string | null;
};

export function trimOrNull(value?: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
