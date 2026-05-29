"use server";

import { revalidatePath } from "next/cache";

import { actionError, type ActionResult } from "@/lib/actions/types";
import { TEAM_PHOTOS_BUCKET } from "@/lib/constants";
import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";

export type TeamEntity = "distributors" | "staff";

export async function getSignedTeamPhotoUrl(
  path: string | null | undefined
): Promise<string | null> {
  if (!path) return null;
  const urls = await getSignedTeamPhotoUrls([path]);
  return urls[path] ?? null;
}

export async function getSignedTeamPhotoUrls(
  paths: (string | null | undefined)[]
): Promise<Record<string, string>> {
  const unique = Array.from(new Set(paths.filter((p): p is string => !!p)));
  if (unique.length === 0) return {};

  const supabase = createClient();
  const result: Record<string, string> = {};

  await Promise.all(
    unique.map(async (path) => {
      const { data, error } = await queryWithTimeout(
        supabase.storage.from(TEAM_PHOTOS_BUCKET).createSignedUrl(path, 3600)
      );
      if (!error && data?.signedUrl) {
        result[path] = data.signedUrl;
      }
    })
  );

  return result;
}

export async function uploadTeamProfilePhoto(
  entity: TeamEntity,
  id: string,
  formData: FormData
): Promise<ActionResult> {
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return { success: true };
  }

  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${entity}/${id}/profile.${ext}`;

  const { data: existing } = await queryWithTimeout(
    supabase.from(entity).select("photo_path").eq("id", id).maybeSingle()
  );

  if (existing?.photo_path) {
    await queryWithTimeout(
      supabase.storage.from(TEAM_PHOTOS_BUCKET).remove([existing.photo_path])
    );
  }

  const { error: uploadError } = await queryWithTimeout(
    supabase.storage.from(TEAM_PHOTOS_BUCKET).upload(path, file, {
      contentType: file.type,
      upsert: true,
    })
  );

  if (uploadError) return actionError(uploadError.message);

  const { error: dbError } = await queryWithTimeout(
    supabase.from(entity).update({ photo_path: path }).eq("id", id)
  );

  if (dbError) return actionError(dbError.message);

  revalidatePath(entity === "distributors" ? `/distributors/${id}` : `/staff/${id}`);
  revalidatePath("/distributors");
  return { success: true };
}

export async function removeTeamProfilePhoto(
  entity: TeamEntity,
  id: string
): Promise<ActionResult> {
  const supabase = createClient();
  const { data: row } = await queryWithTimeout(
    supabase.from(entity).select("photo_path").eq("id", id).maybeSingle()
  );

  if (row?.photo_path) {
    await queryWithTimeout(
      supabase.storage.from(TEAM_PHOTOS_BUCKET).remove([row.photo_path])
    );
  }

  const { error } = await queryWithTimeout(
    supabase.from(entity).update({ photo_path: null }).eq("id", id)
  );

  if (error) return actionError(error.message);
  revalidatePath(entity === "distributors" ? `/distributors/${id}` : `/staff/${id}`);
  revalidatePath("/distributors");
  return { success: true };
}

async function deleteTeamPhotoPath(path: string | null | undefined) {
  if (!path) return;
  const supabase = createClient();
  await queryWithTimeout(
    supabase.storage.from(TEAM_PHOTOS_BUCKET).remove([path])
  );
}

export async function deleteEntityPhoto(
  entity: TeamEntity,
  photoPath: string | null | undefined
) {
  await deleteTeamPhotoPath(photoPath);
}
