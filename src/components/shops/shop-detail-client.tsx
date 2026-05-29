"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  Info,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  Trash2,
  User,
  Users,
} from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ExportPdfButton } from "@/components/common/export-pdf-button";
import { exportShopPdf, prepareShopProfilePdf } from "@/lib/pdf";
import { ErrorMessage } from "@/components/common/error-message";
import { StaffRoleBadge } from "@/components/common/staff-role-badge";
import { DistributorHistoryList } from "@/components/shops/distributor-history-list";
import { PhotoGallery, type GalleryPhoto } from "@/components/shops/photo-gallery";
import { ShopStaffHistoryList } from "@/components/shops/shop-staff-history-list";
import { buttonVariants } from "@/components/ui/button";
import { deleteShop } from "@/lib/actions/shops";
import type { DistributorHistoryRow } from "@/lib/queries/shops";
import type { ShopListItem } from "@/lib/queries/shops";
import type { ShopStaffHistoryRow } from "@/lib/queries/shops";
import { getShopOrderBookers, getShopSalesmen } from "@/lib/shop-staff-utils";
import {
  formatCoordinates,
  formatDate,
  formatPhone,
  getMapsDirectionsUrl,
  getMapsUrl,
  cn,
} from "@/lib/utils";

type ShopDetailClientProps = {
  shop: ShopListItem;
  photos: GalleryPhoto[];
  distributorHistory: DistributorHistoryRow[];
  shopStaffHistory: ShopStaffHistoryRow[];
  shopStaffHistoryAvailable: boolean;
};

function InfoCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "surface-elevated overflow-hidden",
        className
      )}
    >
      <div className="border-b border-border/50 bg-muted/20 px-4 py-3 sm:px-5">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      <div className="min-w-0 p-4 sm:p-5">{children}</div>
    </section>
  );
}

function InfoItem({
  label,
  value,
  href,
  mono,
}: {
  label: string;
  value: string;
  href?: string;
  mono?: boolean;
}) {
  const content = (
    <span className={cn("text-[0.9375rem] text-foreground", mono && "font-mono text-sm")}>
      {value}
    </span>
  );

  return (
    <div className="min-w-0 py-2.5 sm:py-3">
      <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <div className="mt-1 break-words">
        {href ? (
          <Link href={href} className="font-medium text-primary hover:underline">
            {value}
          </Link>
        ) : (
          content
        )}
      </div>
    </div>
  );
}

function StaffChip({
  id,
  name,
  role,
}: {
  id: string;
  name: string;
  role: import("@/types/database").StaffRole;
}) {
  return (
    <Link
      href={`/staff/${id}`}
      className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-xl border border-border/70 bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-muted/40"
    >
      <span className="truncate">{name}</span>
      <StaffRoleBadge role={role} />
    </Link>
  );
}

export function ShopDetailClient({
  shop,
  photos,
  distributorHistory,
  shopStaffHistory,
  shopStaffHistoryAvailable,
}: ShopDetailClientProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = deleting || confirmOpen;

  const mapsPinUrl = getMapsUrl(shop.lat, shop.lng);
  const mapsNavUrl = getMapsDirectionsUrl(shop.lat, shop.lng);
  const orderBookers = getShopOrderBookers(shop.assigned_staff);
  const salesmen = getShopSalesmen(shop.assigned_staff);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    const result = await deleteShop(shop.id);
    setDeleting(false);
    if (!result.success) {
      setError(result.error);
      return false;
    }
    router.push("/shops");
    router.refresh();
    return true;
  }

  return (
    <div className="space-y-5 pb-4 sm:space-y-6">
      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <ExportPdfButton
          label="Download PDF"
          onClick={async () => {
            const pdfData = await prepareShopProfilePdf(shop.id);
            await exportShopPdf({
              shop,
              photos: pdfData.photos,
              distributor: pdfData.distributor,
              assignedStaff: pdfData.assignedStaff,
              distributorRoster: pdfData.distributorRoster,
              distributorHistory,
              shopStaffHistory: shopStaffHistoryAvailable ? shopStaffHistory : [],
            });
          }}
        />
        <Link
          href={`/shops/${shop.id}/edit`}
          aria-disabled={busy}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-11 flex-1 gap-2 sm:flex-none",
            busy && "pointer-events-none opacity-50"
          )}
        >
          <Pencil className="size-4" aria-hidden />
          Edit shop
        </Link>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={busy}
          className={cn(
            buttonVariants({ variant: "destructive", size: "sm" }),
            "min-h-11 flex-1 gap-2 sm:flex-none"
          )}
        >
          <Trash2 className="size-4" aria-hidden />
          Delete
        </button>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Hero */}
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br from-primary/[0.06] via-card to-card p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-display text-2xl font-normal text-foreground sm:text-3xl">
                {shop.name || "Unnamed shop"}
              </h1>
              {shop.category && (
                <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                  {shop.category}
                </span>
              )}
            </div>
            {shop.shopkeeper_name && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <User className="size-4 shrink-0" aria-hidden />
                {shop.shopkeeper_name}
              </p>
            )}
            {(shop.area?.name || shop.sub_area?.name) && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-4 shrink-0" aria-hidden />
                {[shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          {shop.phone && (
            <a
              href={`tel:${shop.phone.replace(/\s/g, "")}`}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border/70 bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Phone className="size-4" aria-hidden />
              {formatPhone(shop.phone)}
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
        {/* Main column */}
        <div className="space-y-5 lg:col-span-2 lg:space-y-6">
          <InfoCard title="Shop details">
            <div className="grid gap-x-6 sm:grid-cols-2">
              <InfoItem label="Address" value={shop.address || "—"} />
              <InfoItem label="Hint" value={shop.hint || "—"} />
              <InfoItem
                label="Area"
                value={shop.area?.name || "—"}
                href={shop.area_id ? `/areas/${shop.area_id}` : undefined}
              />
              <InfoItem label="Sub area" value={shop.sub_area?.name || "—"} />
              <InfoItem label="Added" value={formatDate(shop.created_at)} />
            </div>
          </InfoCard>

          <InfoCard title="Location">
            {shop.lat != null && shop.lng != null ? (
              <div className="space-y-4">
                <p className="font-mono text-sm text-foreground">
                  {formatCoordinates(shop.lat, shop.lng)}
                </p>
                {mapsNavUrl && mapsPinUrl && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <a
                      href={mapsNavUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(buttonVariants(), "min-h-11 w-full gap-2 sm:flex-1")}
                    >
                      <Navigation className="size-4" aria-hidden />
                      Navigate
                    </a>
                    <a
                      href={mapsPinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "min-h-11 w-full gap-2 sm:flex-1"
                      )}
                    >
                      <MapPin className="size-4" aria-hidden />
                      View on map
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No GPS coordinates saved. Edit the shop to add a pin.
              </p>
            )}
          </InfoCard>

          {photos.length > 0 && (
            <InfoCard title="Photos">
              <PhotoGallery photos={photos} />
            </InfoCard>
          )}
        </div>

        {/* Sidebar: team */}
        <div className="space-y-5 lg:space-y-6">
          <InfoCard title="Distributor & team">
            <div className="space-y-5">
              <div>
                <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Distributor
                </p>
                {shop.distributor ? (
                  <Link
                    href={`/distributors/${shop.distributor.id}`}
                    className="mt-1 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-primary hover:underline"
                  >
                    <Building2 className="size-4 shrink-0" aria-hidden />
                    {shop.distributor.name}
                  </Link>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">Not assigned</p>
                )}
              </div>

              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-blue-950">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    OB and salesmen are chosen per shop when you add or edit. Change them under{" "}
                    <strong className="font-semibold">Edit shop</strong> — only staff on this
                    distributor can be selected.
                  </span>
                </p>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  <Users className="size-3.5" aria-hidden />
                  Order bookers ({orderBookers.length})
                </p>
                {orderBookers.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {orderBookers.map((s) => (
                      <StaffChip key={s.id} id={s.id} name={s.name} role={s.role} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">None on this distributor</p>
                )}
              </div>

              <div>
                <p className="mb-2 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Salesmen ({salesmen.length})
                </p>
                {salesmen.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {salesmen.map((s) => (
                      <StaffChip key={s.id} id={s.id} name={s.name} role={s.role} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">None on this distributor</p>
                )}
              </div>
            </div>
          </InfoCard>
        </div>
      </div>

      {/* History */}
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        <InfoCard title="Distributor history">
          <p className="mb-4 text-xs text-muted-foreground">
            Logged when you change this shop&apos;s distributor on edit.
          </p>
          <DistributorHistoryList history={distributorHistory} />
        </InfoCard>

        <InfoCard title="OB &amp; salesman history">
          <p className="mb-4 text-xs text-muted-foreground">
            Logged when you add or remove order bookers / salesmen on this shop.
          </p>
          {!shopStaffHistoryAvailable ? (
            <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-950">
              Run <code className="font-mono text-xs">shop-staff.sql</code> in Supabase to enable
              per-shop team tracking.
            </p>
          ) : (
            <ShopStaffHistoryList history={shopStaffHistory} />
          )}
        </InfoCard>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        description={`Are you sure you want to delete "${shop.name || "this shop"}"? This cannot be undone.`}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
