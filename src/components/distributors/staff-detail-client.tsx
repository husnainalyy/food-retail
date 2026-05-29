"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ExportPdfButton } from "@/components/common/export-pdf-button";
import { exportStaffPdf } from "@/lib/pdf";
import { ResponsiveTable } from "@/components/common/responsive-table";
import { StaffRoleBadge } from "@/components/common/staff-role-badge";
import { FormerDistributorLabel } from "@/components/distributors/former-distributor-label";
import {
  DateRow,
  DetailRow,
  EmailRow,
  PhoneRow,
} from "@/components/distributors/profile-detail-rows";
import { ProfileAvatar } from "@/components/distributors/profile-avatar";
import { buttonVariants } from "@/components/ui/button";
import { deleteStaff } from "@/lib/actions/staff";
import type { ShopListItem } from "@/lib/queries/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { getStaffDistributorDisplay } from "@/lib/staff-utils";
import { formatDate, formatPhone, cn } from "@/lib/utils";

type StaffDetailClientProps = {
  member: StaffWithDistributor;
  photoUrl: string | null;
  shops: ShopListItem[];
};

const roleLabels = {
  OB: "Order Booker",
  SM: "Salesman",
  Both: "Order Booker & Salesman",
} as const;

export function StaffDetailClient({ member, photoUrl, shops }: StaffDetailClientProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const busy = deleting || confirmOpen;
  const [error, setError] = useState<string | null>(null);

  const distributorDisplay = getStaffDistributorDisplay(member);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    const result = await deleteStaff(member.id);
    setDeleting(false);
    if (!result.success) {
      setError(result.error);
      return false;
    }
    router.push("/distributors");
    router.refresh();
    return true;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <ExportPdfButton
          label="Download PDF"
          onClick={() => exportStaffPdf({ member, shops })}
        />
        <Link
          href={`/staff/${member.id}/edit`}
          aria-disabled={busy}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-11 gap-2",
            busy && "pointer-events-none opacity-50"
          )}
        >
          <Pencil className="size-4" aria-hidden />
          Edit
        </Link>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={busy}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-11 gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
          )}
        >
          <Trash2 className="size-4" aria-hidden />
          Delete
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <section className="surface-elevated flex gap-4 p-4 sm:p-5">
        <ProfileAvatar name={member.name} photoUrl={photoUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-foreground">{member.name}</h2>
            <StaffRoleBadge role={member.role} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {roleLabels[member.role]} · Added {formatDate(member.created_at)}
          </p>
          <p className="mt-2 text-sm">
            <span className="text-muted-foreground">Distributor: </span>
            <FormerDistributorLabel display={distributorDisplay} />
          </p>
        </div>
      </section>

      <section className="surface-elevated p-4 sm:p-5">
        <h2 className="mb-2 text-sm font-semibold text-foreground">Contact & details</h2>
        <dl>
          <PhoneRow label="Phone" value={member.phone} />
          <PhoneRow label="Secondary phone" value={member.phone_secondary} />
          <EmailRow label="Email" value={member.email} />
          <DetailRow label="Address" value={member.address} />
          <DetailRow label="City" value={member.city} />
          <DetailRow label="CNIC / ID" value={member.cnic} />
          <DetailRow label="Emergency contact" value={member.emergency_contact} />
          <PhoneRow label="Emergency phone" value={member.emergency_phone} />
          <DetailRow label="Notes" value={member.notes} />
          <DateRow label="Added" iso={member.created_at} />
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Shops via distributor ({shops.length})
        </h2>
        {distributorDisplay.kind === "deleted" && (
          <p className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
            Previously linked to <strong>{distributorDisplay.name}</strong> (deleted). Assign a
            new distributor in Edit to see live shop lists again.
          </p>
        )}
        {distributorDisplay.kind === "none" && (
          <p className="px-1 text-sm text-muted-foreground">
            No distributor assigned.{" "}
            <Link href={`/staff/${member.id}/edit`} className="font-medium text-primary hover:underline">
              Link one
            </Link>{" "}
            to see their shops.
          </p>
        )}
        {distributorDisplay.kind === "active" && (
          <p className="px-1 text-sm text-muted-foreground">
            Shops assigned to{" "}
            <Link
              href={`/distributors/${distributorDisplay.id}`}
              className="font-medium text-primary hover:underline"
            >
              {distributorDisplay.name}
            </Link>
            .
          </p>
        )}
        <ResponsiveTable
          rows={shops}
          rowKey={(r) => r.id}
          emptyMessage={
            distributorDisplay.kind === "active"
              ? "No shops under this distributor yet."
              : "No shops to show for the current distributor link."
          }
          columns={[
            {
              key: "name",
              header: "Shop",
              cell: (r) => (
                <Link href={`/shops/${r.id}`} className="font-medium text-primary hover:underline">
                  {r.name || "Unnamed shop"}
                </Link>
              ),
            },
            {
              key: "area",
              header: "Area",
              cell: (r) =>
                [r.area?.name, r.sub_area?.name].filter(Boolean).join(" · ") || "—",
            },
            {
              key: "phone",
              header: "Phone",
              cell: (r) => formatPhone(r.phone),
            },
            {
              key: "category",
              header: "Category",
              cell: (r) => r.category ?? "—",
            },
          ]}
        />
      </section>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        description={`Delete "${member.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
