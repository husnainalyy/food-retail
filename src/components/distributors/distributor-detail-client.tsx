"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { ExportPdfButton } from "@/components/common/export-pdf-button";
import { ResponsiveTable } from "@/components/common/responsive-table";
import { exportDistributorPdf } from "@/lib/pdf";
import { StaffRoleBadge } from "@/components/common/staff-role-badge";
import { DeleteDistributorDialog } from "@/components/distributors/delete-distributor-dialog";
import {
  DetailRow,
  EmailRow,
  PhoneRow,
} from "@/components/distributors/profile-detail-rows";
import { ProfileAvatar } from "@/components/distributors/profile-avatar";
import { buttonVariants } from "@/components/ui/button";
import type {
  DistributorRow,
  DistributorShopHistoryRow,
} from "@/lib/queries/distributors";
import type { ShopListItem } from "@/lib/queries/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { formatDate, formatPhone, cn } from "@/lib/utils";

type DistributorDetailClientProps = {
  distributor: DistributorRow;
  photoUrl: string | null;
  shops: ShopListItem[];
  staff: StaffWithDistributor[];
  history: DistributorShopHistoryRow[];
};

export function DistributorDetailClient({
  distributor,
  photoUrl,
  shops,
  staff,
  history,
}: DistributorDetailClientProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const busy = confirmOpen;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <ExportPdfButton
          label="Download PDF"
          onClick={() =>
            exportDistributorPdf({ distributor, staff, shops, history })
          }
        />
        <Link
          href={`/distributors/${distributor.id}/edit`}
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

      <section className="surface-elevated flex gap-4 p-4 sm:p-5">
        <ProfileAvatar name={distributor.name} photoUrl={photoUrl} />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-semibold text-foreground">{distributor.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Distributor · Added {formatDate(distributor.created_at)}
          </p>
        </div>
      </section>

      <section className="surface-elevated p-4 sm:p-5">
        <h2 className="mb-2 text-sm font-semibold text-foreground">Contact & details</h2>
        <dl>
          <DetailRow label="Contact person" value={distributor.contact_person} />
          <PhoneRow label="Phone" value={distributor.phone} />
          <PhoneRow label="Secondary phone" value={distributor.phone_secondary} />
          <EmailRow label="Email" value={distributor.email} />
          <DetailRow label="Address" value={distributor.address} />
          <DetailRow label="City" value={distributor.city} />
          <DetailRow label="Notes" value={distributor.notes} />
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Field staff ({staff.length})
        </h2>
        <ResponsiveTable
          rows={staff}
          rowKey={(r) => r.id}
          emptyMessage="No staff linked to this distributor."
          columns={[
            {
              key: "name",
              header: "Name",
              cell: (r) => (
                <Link href={`/staff/${r.id}`} className="font-medium text-primary hover:underline">
                  {r.name}
                </Link>
              ),
            },
            {
              key: "role",
              header: "Role",
              cell: (r) => <StaffRoleBadge role={r.role} />,
            },
            {
              key: "phone",
              header: "Phone",
              cell: (r) => formatPhone(r.phone),
            },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Assigned shops ({shops.length})
        </h2>
        <ResponsiveTable
          rows={shops}
          rowKey={(r) => r.id}
          emptyMessage="No shops assigned yet."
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

      <section className="space-y-3">
        <h2 className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Shop assignment history
        </h2>
        <ResponsiveTable
          rows={history}
          rowKey={(r) => r.id}
          emptyMessage="No assignment history recorded."
          columns={[
            {
              key: "shop",
              header: "Shop",
              cell: (r) =>
                r.shop ? (
                  <Link
                    href={`/shops/${r.shop.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {r.shop.name || "Unnamed shop"}
                  </Link>
                ) : (
                  "—"
                ),
            },
            {
              key: "assigned",
              header: "Assigned",
              cell: (r) => formatDate(r.assigned_at),
            },
            {
              key: "removed",
              header: "Removed",
              cell: (r) => (r.removed_at ? formatDate(r.removed_at) : "Current"),
            },
          ]}
        />
      </section>

      <DeleteDistributorDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        distributorId={distributor.id}
        distributorName={distributor.name}
        staffCount={staff.length}
        shopCount={shops.length}
        onSuccess={() => {
          router.push("/distributors");
          router.refresh();
        }}
      />
    </div>
  );
}
