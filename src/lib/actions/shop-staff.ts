"use server";

import { actionError, type ActionResult } from "@/lib/actions/types";
import { queryWithTimeout } from "@/lib/supabase/fetch-with-timeout";
import { createClient } from "@/lib/supabase/server";
import type { StaffRole } from "@/types/database";

async function validateStaffForDistributor(
  distributorId: string,
  staffIds: string[]
): Promise<ActionResult & { staff?: { id: string; name: string; role: StaffRole }[] }> {
  if (staffIds.length === 0) return { success: true, staff: [] };

  const unique = Array.from(new Set(staffIds));
  const supabase = createClient();
  const { data, error } = await queryWithTimeout(
    supabase
      .from("staff")
      .select("id, name, role, distributor_id")
      .in("id", unique)
  );

  if (error) return actionError(error.message);
  if (!data || data.length !== unique.length) {
    return actionError("One or more selected team members were not found.");
  }

  for (const row of data) {
    if (row.distributor_id !== distributorId) {
      return actionError(
        `"${row.name}" is not on the selected distributor. Pick staff from that distributor only.`
      );
    }
  }

  return {
    success: true,
    staff: data.map((r) => ({
      id: r.id,
      name: r.name,
      role: r.role as StaffRole,
    })),
  };
}

export async function syncShopStaff(
  shopId: string,
  distributorId: string | null,
  orderBookerIds: string[],
  salesmanIds: string[]
): Promise<ActionResult> {
  const allIds = Array.from(new Set([...orderBookerIds, ...salesmanIds]));

  if (allIds.length > 0 && !distributorId) {
    return actionError("Select a distributor before assigning order bookers or salesmen.");
  }

  if (distributorId) {
    const check = await validateStaffForDistributor(distributorId, allIds);
    if (!check.success) return check;
  } else if (allIds.length > 0) {
    return actionError("Select a distributor before assigning team members.");
  }

  const supabase = createClient();

  type ExistingRow = {
    staff_id: string;
    staff: { id: string; name: string; role: string } | null;
  };

  const { data: existing, error: existingErr } = await queryWithTimeout(
    supabase
      .from("shop_staff")
      .select("staff_id, staff:staff(id, name, role)")
      .eq("shop_id", shopId)
  );

  if (existingErr) return actionError(existingErr.message);

  const existingRows = (existing ?? []) as ExistingRow[];
  const prevIds = new Set(existingRows.map((r) => r.staff_id));
  const nextIds = new Set(allIds);

  const removed = Array.from(prevIds).filter((id) => !nextIds.has(id));
  const added = Array.from(nextIds).filter((id) => !prevIds.has(id));

  const { error: delErr } = await queryWithTimeout(
    supabase.from("shop_staff").delete().eq("shop_id", shopId)
  );
  if (delErr) return actionError(delErr.message);

  if (allIds.length > 0) {
    const { error: insErr } = await queryWithTimeout(
      supabase.from("shop_staff").insert(
        allIds.map((staff_id) => ({ shop_id: shopId, staff_id }))
      )
    );
    if (insErr) return actionError(insErr.message);
  }

  const staffMeta = new Map<string, { name: string; role: string }>();
  for (const row of existingRows) {
    const s = row.staff;
    if (s) staffMeta.set(row.staff_id, { name: s.name, role: s.role });
  }

  if (added.length > 0) {
    const { data: addedRows } = await queryWithTimeout(
      supabase.from("staff").select("id, name, role").in("id", added)
    );
    for (const r of addedRows ?? []) {
      staffMeta.set(r.id, { name: r.name, role: r.role });
    }
  }

  const historyRows = [
    ...removed.map((staff_id) => {
      const meta = staffMeta.get(staff_id);
      return {
        shop_id: shopId,
        staff_id,
        staff_name: meta?.name ?? "Unknown",
        staff_role: meta?.role ?? "OB",
        event: "removed" as const,
      };
    }),
    ...added.map((staff_id) => {
      const meta = staffMeta.get(staff_id)!;
      return {
        shop_id: shopId,
        staff_id,
        staff_name: meta.name,
        staff_role: meta.role,
        event: "assigned" as const,
      };
    }),
  ];

  if (historyRows.length > 0) {
    const { error: histErr } = await queryWithTimeout(
      supabase.from("shop_staff_history").insert(historyRows)
    );
    if (histErr) return actionError(histErr.message);
  }

  return { success: true };
}
