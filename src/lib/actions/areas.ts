"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { actionError, type ActionResult } from "@/lib/actions/types";
import type { AreaFormData, SubAreaFormData } from "@/lib/area-types";
import { trimOrNull } from "@/lib/area-types";
import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type AreaInsert = Database["public"]["Tables"]["areas"]["Insert"];
type SubAreaInsert = Database["public"]["Tables"]["sub_areas"]["Insert"];

function revalidateAreas() {
  revalidateTag("areas");
  revalidatePath("/areas");
  revalidatePath("/shops");
}

function parseAreaPayload(data: AreaFormData): AreaInsert {
  return {
    name: trimOrNull(data.name) ?? "",
    code: trimOrNull(data.code),
    city: trimOrNull(data.city),
    region: trimOrNull(data.region),
    description: trimOrNull(data.description),
    notes: trimOrNull(data.notes),
  };
}

function parseSubAreaPayload(data: SubAreaFormData): SubAreaInsert {
  return {
    name: trimOrNull(data.name) ?? "",
    area_id: data.area_id || null,
    description: trimOrNull(data.description),
    landmark: trimOrNull(data.landmark),
    notes: trimOrNull(data.notes),
  };
}

export async function createArea(data: AreaFormData): Promise<ActionResult & { id?: string }> {
  const name = trimOrNull(data.name);
  if (!name) return actionError("Area name is required.");

  const supabase = createClient();
  const { data: row, error } = await queryWithTimeout(
    supabase.from("areas").insert(parseAreaPayload({ ...data, name })).select("id").single()
  );

  if (error) return actionError(error.message);
  revalidateAreas();
  return { success: true, id: row.id };
}

export async function updateArea(id: string, data: AreaFormData): Promise<ActionResult> {
  const name = trimOrNull(data.name);
  if (!name) return actionError("Area name is required.");

  const supabase = createClient();
  const { error } = await queryWithTimeout(
    supabase.from("areas").update(parseAreaPayload({ ...data, name })).eq("id", id)
  );

  if (error) return actionError(error.message);
  revalidateAreas();
  return { success: true };
}

export async function deleteArea(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await queryWithTimeout(
    supabase.from("areas").delete().eq("id", id)
  );

  if (error) return actionError(error.message);
  revalidateAreas();
  return { success: true };
}

export async function createSubArea(
  data: SubAreaFormData
): Promise<ActionResult & { id?: string }> {
  if (!data.area_id) return actionError("Please select an area.");
  const name = trimOrNull(data.name);
  if (!name) return actionError("Sub area name is required.");

  const supabase = createClient();
  const { data: row, error } = await queryWithTimeout(
    supabase.from("sub_areas").insert(parseSubAreaPayload({ ...data, name })).select("id").single()
  );

  if (error) return actionError(error.message);
  revalidateAreas();
  return { success: true, id: row.id };
}

export async function updateSubArea(id: string, data: SubAreaFormData): Promise<ActionResult> {
  if (!data.area_id) return actionError("Please select an area.");
  const name = trimOrNull(data.name);
  if (!name) return actionError("Sub area name is required.");

  const supabase = createClient();
  const { error } = await queryWithTimeout(
    supabase.from("sub_areas").update(parseSubAreaPayload({ ...data, name })).eq("id", id)
  );

  if (error) return actionError(error.message);
  revalidateAreas();
  return { success: true };
}

export async function deleteSubArea(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await queryWithTimeout(
    supabase.from("sub_areas").delete().eq("id", id)
  );

  if (error) return actionError(error.message);
  revalidateAreas();
  return { success: true };
}
