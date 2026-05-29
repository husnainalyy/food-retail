"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Trash2, User } from "lucide-react";
import { useRouter } from "next/navigation";

import { DeleteDistributorDialog } from "@/components/distributors/delete-distributor-dialog";
import type { DistributorRow } from "@/lib/queries/distributors";
import { formatPhone } from "@/lib/utils";

type DistributorListItemProps = {
  distributor: DistributorRow;
  photoUrl: string | null;
  staffCount: number;
};

export function DistributorListItem({
  distributor,
  photoUrl,
  staffCount,
}: DistributorListItemProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const subtitle = [
    distributor.contact_person,
    formatPhone(distributor.phone) !== "—" ? formatPhone(distributor.phone) : null,
    distributor.city,
    staffCount > 0 ? `${staffCount} staff` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <div className="flex min-h-[4.25rem] items-stretch rounded-2xl border border-border/70 bg-card shadow-soft">
        <Link
          href={`/distributors/${distributor.id}`}
          className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/30"
        >
          <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted">
            {photoUrl ? (
              <Image
                src={photoUrl}
                alt=""
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <User className="size-5" aria-hidden />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">{distributor.name}</p>
            {subtitle ? (
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        </Link>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="flex min-w-[3.75rem] items-center justify-center border-l border-border/60 text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
          aria-label={`Delete ${distributor.name}`}
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>

      <DeleteDistributorDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        distributorId={distributor.id}
        distributorName={distributor.name}
        staffCount={staffCount}
        onSuccess={() => router.refresh()}
      />
    </>
  );
}
