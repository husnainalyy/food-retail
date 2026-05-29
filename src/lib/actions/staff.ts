"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { actionError, type ActionResult } from "@/lib/actions/types";
import { deleteEntityPhoto, uploadTeamProfilePhoto } from "@/lib/actions/team-photos";
import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { StaffFormData } from "@/lib/team-types";
import { trimOrNull } from "@/lib/team-types";
import type { Database, StaffRole } from "@/types/database";

type StaffInsert = Database["public"]["Tables"]["staff"]["Insert"];
type StaffUpdate = Database["public"]["Tables"]["staff"]["Update"];

function revalidateStaff(id?: string) {
  revalidateTag("staff");
  revalidateTag("distributors");
  revalidatePath("/distributors");
  revalidatePath("/shops");
  if (id) {
    revalidatePath(`/staff/${id}`);
    revalidatePath(`/staff/${id}/edit`);
  }
}

function parseStaffPayload(data: StaffFormData): StaffInsert {
  return {
    name: trimOrNull(data.name) ?? "",
    role: (data.role as StaffRole) ?? "OB",
    distributor_id: data.distributor_id || null,
    phone: trimOrNull(data.phone),
    phone_secondary: trimOrNull(data.phone_secondary),
    email: trimOrNull(data.email),
    address: trimOrNull(data.address),
    city: trimOrNull(data.city),
    cnic: trimOrNull(data.cnic),
    emergency_contact: trimOrNull(data.emergency_contact),
    emergency_phone: trimOrNull(data.emergency_phone),
    notes: trimOrNull(data.notes),
  };
}

export async function createStaff(
  data: StaffFormData,
  photoFormData?: FormData | null
): Promise<ActionResult & { id?: string }> {
  const name = trimOrNull(data.name);
  if (!name) return actionError("Staff name is required.");
  if (!data.role) return actionError("Role is required.");

  const supabase = createClient();
  const { data: row, error } = await queryWithTimeout(
    supabase.from("staff").insert(parseStaffPayload({ ...data, name })).select("id").single()
  );

  if (error) return actionError(error.message);

  if (photoFormData) {
    const upload = await uploadTeamProfilePhoto("staff", row.id, photoFormData);
    if (!upload.success) return upload;
  }

  revalidateStaff(row.id);
  return { success: true, id: row.id };
}

export async function updateStaff(
  id: string,
  data: StaffFormData,
  photoFormData?: FormData | null,
  removePhoto?: boolean
): Promise<ActionResult> {
  const name = trimOrNull(data.name);
  if (!name) return actionError("Staff name is required.");
  if (!data.role) return actionError("Role is required.");

  const supabase = createClient();
  const distributorId = data.distributor_id || null;
  const payload: StaffUpdate = {
    ...parseStaffPayload({ ...data, name }),
    ...(distributorId ? { former_distributor_name: null } : {}),
  };

  const { error } = await queryWithTimeout(
    supabase.from("staff").update(payload).eq("id", id)
  );

  if (error) return actionError(error.message);

  if (removePhoto) {
    const { data: row } = await queryWithTimeout(
      supabase.from("staff").select("photo_path").eq("id", id).maybeSingle()
    );
    await deleteEntityPhoto("staff", row?.photo_path);
    await queryWithTimeout(
      supabase.from("staff").update({ photo_path: null }).eq("id", id)
    );
  } else if (photoFormData) {
    const upload = await uploadTeamProfilePhoto("staff", id, photoFormData);
    if (!upload.success) return upload;
  }

  revalidateStaff(id);
  return { success: true };
}

export async function deleteStaffRecords(ids: string[]): Promise<ActionResult> {
  if (ids.length === 0) return { success: true };

  const supabase = createClient();
  const { data: rows, error: fetchError } = await queryWithTimeout(
    supabase.from("staff").select("id, photo_path").in("id", ids)
  );

  if (fetchError) return actionError(fetchError.message);

  for (const row of rows ?? []) {
    await deleteEntityPhoto("staff", row.photo_path);
  }

  const { error } = await queryWithTimeout(
    supabase.from("staff").delete().in("id", ids)
  );

  if (error) return actionError(error.message);
  revalidateStaff();
  return { success: true };
}

export async function deleteStaff(id: string): Promise<ActionResult> {
  return deleteStaffRecords([id]);
}
