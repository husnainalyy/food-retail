import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type AreaRow = Database["public"]["Tables"]["areas"]["Row"];
export type SubAreaRow = Database["public"]["Tables"]["sub_areas"]["Row"];

export type AreaWithSubAreas = AreaRow & {
  sub_areas: SubAreaRow[];
};

async function fetchAreas(): Promise<AreaRow[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase.from("areas").select("*").order("name")
  );
  if (error) throw new Error(error.message);
  return data ?? [];
}

async function fetchSubAreas(): Promise<SubAreaRow[]> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase.from("sub_areas").select("*").order("name")
  );
  if (error) throw new Error(error.message);
  return data ?? [];
}

async function fetchAreasWithSubAreas(): Promise<AreaWithSubAreas[]> {
  const [areas, subAreas] = await Promise.all([fetchAreas(), fetchSubAreas()]);
  return areas.map((area) => ({
    ...area,
    sub_areas: subAreas.filter((sa) => sa.area_id === area.id),
  }));
}

export async function getAreas(): Promise<AreaRow[]> {
  return fetchAreas();
}

export async function getSubAreas(): Promise<SubAreaRow[]> {
  return fetchSubAreas();
}

export async function getAreasWithSubAreas(): Promise<AreaWithSubAreas[]> {
  return fetchAreasWithSubAreas();
}

export async function getAreaById(id: string): Promise<AreaWithSubAreas | null> {
  const supabase = createClient();
  const { data: area, error } = await queryWithTimeout(
    supabase.from("areas").select("*").eq("id", id).maybeSingle()
  );
  if (error) throw new Error(error.message);
  if (!area) return null;

  const { data: subAreas, error: subErr } = await queryWithTimeout(
    supabase.from("sub_areas").select("*").eq("area_id", id).order("name")
  );
  if (subErr) throw new Error(subErr.message);

  return { ...area, sub_areas: subAreas ?? [] };
}

export async function getSubAreaById(id: string): Promise<SubAreaRow | null> {
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase.from("sub_areas").select("*").eq("id", id).maybeSingle()
  );
  if (error) throw new Error(error.message);
  return data;
}
