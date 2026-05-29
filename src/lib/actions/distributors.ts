"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { actionError, type ActionResult } from "@/lib/actions/types";
import { deleteEntityPhoto, uploadTeamProfilePhoto } from "@/lib/actions/team-photos";
import { deleteStaffRecords } from "@/lib/actions/staff";
import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { DistributorFormData } from "@/lib/team-types";
import { trimOrNull } from "@/lib/team-types";
import type { Database } from "@/types/database";

type DistributorInsert = Database["public"]["Tables"]["distributors"]["Insert"];
type DistributorUpdate = Database["public"]["Tables"]["distributors"]["Update"];

export type DeleteDistributorMode = "distributor_only" | "with_staff";

function revalidateDistributors(id?: string) {
  revalidateTag("distributors");
  revalidateTag("staff");
  revalidatePath("/distributors");
  revalidatePath("/shops");
  if (id) {
    revalidatePath(`/distributors/${id}`);
    revalidatePath(`/distributors/${id}/edit`);
  }
  revalidatePath("/staff", "layout");
}

function parseDistributorPayload(data: DistributorFormData): DistributorInsert {
  return {
    name: trimOrNull(data.name) ?? "",
    phone: trimOrNull(data.phone),
    phone_secondary: trimOrNull(data.phone_secondary),
    email: trimOrNull(data.email),
    address: trimOrNull(data.address),
    city: trimOrNull(data.city),
    contact_person: trimOrNull(data.contact_person),
    notes: trimOrNull(data.notes),
  };
}

export async function createDistributor(
  data: DistributorFormData,
  photoFormData?: FormData | null
): Promise<ActionResult & { id?: string }> {
  const name = trimOrNull(data.name);
  if (!name) return actionError("Distributor name is required.");

  const supabase = createClient();
  const { data: row, error } = await queryWithTimeout(
    supabase.from("distributors").insert(parseDistributorPayload({ ...data, name })).select("id").single()
  );

  if (error) return actionError(error.message);

  if (photoFormData) {
    const upload = await uploadTeamProfilePhoto("distributors", row.id, photoFormData);
    if (!upload.success) return upload;
  }

  revalidateDistributors(row.id);
  return { success: true, id: row.id };
}

export async function updateDistributor(
  id: string,
  data: DistributorFormData,
  photoFormData?: FormData | null,
  removePhoto?: boolean
): Promise<ActionResult> {
  const name = trimOrNull(data.name);
  if (!name) return actionError("Distributor name is required.");

  const supabase = createClient();
  const payload: DistributorUpdate = parseDistributorPayload({ ...data, name });

  const { error } = await queryWithTimeout(
    supabase.from("distributors").update(payload).eq("id", id)
  );

  if (error) return actionError(error.message);

  if (removePhoto) {
    const { data: row } = await queryWithTimeout(
      supabase.from("distributors").select("photo_path").eq("id", id).maybeSingle()
    );
    await deleteEntityPhoto("distributors", row?.photo_path);
    await queryWithTimeout(
      supabase.from("distributors").update({ photo_path: null }).eq("id", id)
    );
  } else if (photoFormData) {
    const upload = await uploadTeamProfilePhoto("distributors", id, photoFormData);
    if (!upload.success) return upload;
  }

  revalidateDistributors(id);
  return { success: true };
}

export async function deleteDistributor(
  id: string,
  mode: DeleteDistributorMode = "distributor_only"
): Promise<ActionResult> {
  const supabase = createClient();

  const { data: distributor, error: fetchError } = await queryWithTimeout(
    supabase.from("distributors").select("id, name, photo_path").eq("id", id).maybeSingle()
  );

  if (fetchError) return actionError(fetchError.message);
  if (!distributor) return actionError("Distributor not found. It may have already been deleted.");

  if (mode === "with_staff") {
    const { data: linkedStaff, error: staffFetchError } = await queryWithTimeout(
      supabase.from("staff").select("id").eq("distributor_id", id)
    );

    if (staffFetchError) return actionError(staffFetchError.message);

    const staffIds = (linkedStaff ?? []).map((s) => s.id);
    if (staffIds.length > 0) {
      const staffDelete = await deleteStaffRecords(staffIds);
      if (!staffDelete.success) return staffDelete;
    }
  } else {
    const { error: unlinkError } = await queryWithTimeout(
      supabase
        .from("staff")
        .update({
          distributor_id: null,
          former_distributor_name: distributor.name,
        })
        .eq("distributor_id", id)
    );

    if (unlinkError) return actionError(unlinkError.message);
  }

  await deleteEntityPhoto("distributors", distributor.photo_path);

  const { error: deleteError } = await queryWithTimeout(
    supabase.from("distributors").delete().eq("id", id)
  );

  if (deleteError) return actionError(deleteError.message);

  revalidateDistributors();
  return { success: true };
}
