"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Trash2, User } from "lucide-react";
import { useRouter } from "next/navigation";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { StaffRoleBadge } from "@/components/common/staff-role-badge";
import { FormerDistributorLabel } from "@/components/distributors/former-distributor-label";
import { deleteStaff } from "@/lib/actions/staff";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { getStaffDistributorDisplay } from "@/lib/staff-utils";
import { formatPhone } from "@/lib/utils";

type StaffListItemProps = {
  member: StaffWithDistributor;
  photoUrl: string | null;
};

export function StaffListItem({ member, photoUrl }: StaffListItemProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const distributorDisplay = getStaffDistributorDisplay(member);
  const phoneLine =
    formatPhone(member.phone) !== "—" ? formatPhone(member.phone) : null;

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    const result = await deleteStaff(member.id);
    setDeleting(false);
    if (!result.success) {
      setError(result.error);
      return false;
    }
    router.refresh();
    return true;
  }

  return (
    <>
      <div className="flex min-h-[4.25rem] items-stretch rounded-2xl border border-border/70 bg-card shadow-soft">
        <Link
          href={`/staff/${member.id}`}
          className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/30"
        >
          <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted">
            {photoUrl ? (
              <Image src={photoUrl} alt="" fill className="object-cover" unoptimized />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <User className="size-5" aria-hidden />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">{member.name}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-muted-foreground">
              <FormerDistributorLabel
                display={distributorDisplay}
                linkClassName="text-sm"
              />
              {phoneLine ? <span>· {phoneLine}</span> : null}
            </p>
          </div>
          <StaffRoleBadge role={member.role} />
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        </Link>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="flex min-w-[3.75rem] items-center justify-center border-l border-border/60 text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
          aria-label={`Delete ${member.name}`}
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>
      {error && (
        <p className="mt-1 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        description={`Are you sure you want to delete "${member.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}
