"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  ChevronDown,
  ExternalLink,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  Store,
  Trash2,
  User,
  Users,
} from "lucide-react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  ShopPhotoGrid,
  shopPhotoTileClass,
} from "@/components/shops/shop-photo-grid";
import { buttonVariants } from "@/components/ui/button";
import { fetchShopPhotoUrls } from "@/lib/actions/photos";
import { deleteShop } from "@/lib/actions/shops";
import type { ShopListItem as ShopType } from "@/lib/queries/shops";
import { getShopOrderBookers, getShopSalesmen } from "@/lib/shop-staff-utils";
import { formatPhone, getMapsDirectionsUrl, cn } from "@/lib/utils";

type ShopsTableProps = {
  shops: ShopType[];
};

function CategoryBadge({ category }: { category: string | null }) {
  if (!category) {
    return (
      <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
        —
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
      {category}
    </span>
  );
}

function StaffChips({ names }: { names: string[] }) {
  if (names.length === 0) {
    return <span className="text-sm text-muted-foreground">None assigned</span>;
  }
  return (
    <ul className="flex flex-wrap gap-1.5">
      {names.map((name) => (
        <li
          key={name}
          className="rounded-lg border border-border/60 bg-background px-2.5 py-1 text-xs font-medium text-foreground"
        >
          {name}
        </li>
      ))}
    </ul>
  );
}

function DetailField({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | null | undefined;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  if (!value?.trim()) return null;
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
        {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden /> : null}
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-foreground">{value}</dd>
    </div>
  );
}

function ShopExpandedPanel({
  shop,
  photoUrls,
  loadingPhotos,
}: {
  shop: ShopType;
  photoUrls: string[];
  loadingPhotos: boolean;
}) {
  const mapsNavUrl = getMapsDirectionsUrl(shop.lat, shop.lng);
  const orderBookers = getShopOrderBookers(shop.assigned_staff);
  const salesmen = getShopSalesmen(shop.assigned_staff);
  const area = [shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ");

  return (
    <div className="space-y-5 p-4 sm:p-5">
      {loadingPhotos ? (
        <p className="text-sm text-muted-foreground">Loading photos…</p>
      ) : photoUrls.length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Photos
          </p>
          <ShopPhotoGrid>
            {photoUrls.map((url) => (
              <div key={url} className={shopPhotoTileClass}>
                <Image
                  src={url}
                  alt="Shop"
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 33vw, 120px"
                  unoptimized
                />
              </div>
            ))}
          </ShopPhotoGrid>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-border/60 bg-background p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
            <Store className="size-3.5" aria-hidden />
            Shop details
          </p>
          <dl className="grid gap-3 sm:grid-cols-2">
            <DetailField label="Shopkeeper" value={shop.shopkeeper_name} icon={User} />
            <DetailField label="Phone" value={formatPhone(shop.phone) !== "—" ? formatPhone(shop.phone) : null} icon={Phone} />
            <DetailField label="Area" value={area || null} icon={MapPin} />
            <DetailField label="Address" value={shop.address} />
            <DetailField label="Landmark / hint" value={shop.hint} />
          </dl>
        </div>

        <div className="space-y-4 rounded-xl border border-border/60 bg-background p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
            <Users className="size-3.5" aria-hidden />
            Team on this shop
          </p>
          <div>
            <p className="mb-1.5 text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
              Distributor
            </p>
            {shop.distributor?.name ? (
              <Link
                href={`/distributors/${shop.distributor.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <Building2 className="size-4 shrink-0" aria-hidden />
                {shop.distributor.name}
              </Link>
            ) : (
              <p className="text-sm text-muted-foreground">Not assigned</p>
            )}
          </div>
          <div>
            <p className="mb-1.5 text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
              Order bookers
            </p>
            <StaffChips names={orderBookers.map((s) => s.name)} />
          </div>
          <div>
            <p className="mb-1.5 text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
              Salesmen
            </p>
            <StaffChips names={salesmen.map((s) => s.name)} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-border/50 pt-4 sm:flex-row sm:flex-wrap">
        <Link
          href={`/shops/${shop.id}`}
          className={cn(buttonVariants({ size: "sm" }), "min-h-10 gap-2 sm:flex-1")}
        >
          <ExternalLink className="size-4" aria-hidden />
          Full profile
        </Link>
        <Link
          href={`/shops/${shop.id}/edit`}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-10 gap-2 sm:flex-1"
          )}
        >
          <Pencil className="size-4" aria-hidden />
          Edit
        </Link>
        {mapsNavUrl && (
          <a
            href={mapsNavUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "min-h-10 gap-2 sm:flex-1"
            )}
          >
            <Navigation className="size-4" aria-hidden />
            Navigate
          </a>
        )}
      </div>
    </div>
  );
}

function useShopRowState(shopId: string) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleExpand() {
    const next = !expanded;
    setExpanded(next);
    if (next && photoUrls.length === 0) {
      setLoadingPhotos(true);
      const photos = await fetchShopPhotoUrls(shopId);
      setPhotoUrls(photos.map((p) => p.url).filter(Boolean) as string[]);
      setLoadingPhotos(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteShop(shopId);
    setDeleting(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setConfirmOpen(false);
    router.refresh();
  }

  return {
    expanded,
    toggleExpand,
    confirmOpen,
    setConfirmOpen,
    deleting,
    handleDelete,
    photoUrls,
    loadingPhotos,
    error,
  };
}

function ShopDesktopRow({ shop, srNo }: { shop: ShopType; srNo: number }) {
  const state = useShopRowState(shop.id);
  const area = shop.area?.name ?? "—";

  return (
    <>
      <tr
        className={cn(
          "border-b border-border/50 transition-colors",
          state.expanded ? "bg-primary/[0.04]" : "hover:bg-muted/25"
        )}
      >
        <td className="w-10 px-3 py-3.5">
          <button
            type="button"
            onClick={state.toggleExpand}
            className={cn(
              "flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary",
              state.expanded && "bg-primary/10 text-primary"
            )}
            aria-expanded={state.expanded}
            aria-label={state.expanded ? "Collapse row" : "Expand row"}
          >
            <ChevronDown
              className={cn("size-4 transition-transform duration-200", state.expanded && "rotate-180")}
              aria-hidden
            />
          </button>
        </td>
        <td className="w-10 px-2 py-3.5 text-sm tabular-nums text-muted-foreground">{srNo}</td>
        <td className="min-w-[10rem] px-3 py-3.5">
          <Link
            href={`/shops/${shop.id}`}
            className="font-semibold text-foreground hover:text-primary"
          >
            {shop.name || "Unnamed shop"}
          </Link>
          {shop.shopkeeper_name ? (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{shop.shopkeeper_name}</p>
          ) : null}
        </td>
        <td className="hidden min-w-[6rem] px-3 py-3.5 xl:table-cell">
          <CategoryBadge category={shop.category} />
        </td>
        <td className="hidden min-w-[8rem] max-w-[10rem] truncate px-3 py-3.5 text-sm text-muted-foreground lg:table-cell">
          {area}
        </td>
        <td className="hidden min-w-[8rem] max-w-[12rem] truncate px-3 py-3.5 text-sm lg:table-cell">
          {shop.distributor?.name ?? (
            <span className="text-muted-foreground">—</span>
          )}
        </td>
        <td className="min-w-[7rem] px-3 py-3.5 text-sm text-muted-foreground">
          {formatPhone(shop.phone)}
        </td>
        <td className="w-12 px-2 py-3.5">
          <button
            type="button"
            onClick={() => state.setConfirmOpen(true)}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            aria-label="Delete shop"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </td>
      </tr>

      {state.expanded && (
        <tr className="border-b border-border/50 bg-muted/20">
          <td colSpan={8} className="p-0">
            <ShopExpandedPanel
              shop={shop}
              photoUrls={state.photoUrls}
              loadingPhotos={state.loadingPhotos}
            />
          </td>
        </tr>
      )}

      {state.error && (
        <tr>
          <td colSpan={8} className="px-4 py-2 text-sm text-destructive" role="alert">
            {state.error}
          </td>
        </tr>
      )}

      <ConfirmDialog
        open={state.confirmOpen}
        onOpenChange={state.setConfirmOpen}
        description={`Are you sure you want to delete "${shop.name || "this shop"}"? This cannot be undone.`}
        onConfirm={state.handleDelete}
        loading={state.deleting}
      />
    </>
  );
}

function ShopMobileCard({ shop, srNo }: { shop: ShopType; srNo: number }) {
  const state = useShopRowState(shop.id);
  const area = [shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ");

  return (
    <article
      className={cn(
        "border-b border-border/60 last:border-b-0",
        state.expanded && "bg-primary/[0.03]"
      )}
    >
      <div className="flex items-start gap-2 p-4">
        <button
          type="button"
          onClick={state.toggleExpand}
          className={cn(
            "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/60 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary",
            state.expanded && "border-primary/30 bg-primary/10 text-primary"
          )}
          aria-expanded={state.expanded}
          aria-label={state.expanded ? "Collapse" : "Expand"}
        >
          <ChevronDown
            className={cn("size-4 transition-transform duration-200", state.expanded && "rotate-180")}
            aria-hidden
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs tabular-nums text-muted-foreground">{srNo}.</span>
            <Link
              href={`/shops/${shop.id}`}
              className="text-base font-semibold text-foreground hover:text-primary"
            >
              {shop.name || "Unnamed shop"}
            </Link>
            <CategoryBadge category={shop.category} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {[shop.shopkeeper_name, area, formatPhone(shop.phone) !== "—" ? formatPhone(shop.phone) : null]
              .filter(Boolean)
              .join(" · ") || "No details yet"}
          </p>
          {shop.distributor?.name ? (
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Building2 className="size-3.5 shrink-0" aria-hidden />
              {shop.distributor.name}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => state.setConfirmOpen(true)}
          className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          aria-label="Delete shop"
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>

      {state.expanded && (
        <div className="border-t border-border/50 bg-muted/15">
          <ShopExpandedPanel
            shop={shop}
            photoUrls={state.photoUrls}
            loadingPhotos={state.loadingPhotos}
          />
        </div>
      )}

      {state.error && (
        <p className="px-4 pb-3 text-sm text-destructive" role="alert">
          {state.error}
        </p>
      )}

      <ConfirmDialog
        open={state.confirmOpen}
        onOpenChange={state.setConfirmOpen}
        description={`Are you sure you want to delete "${shop.name || "this shop"}"? This cannot be undone.`}
        onConfirm={state.handleDelete}
        loading={state.deleting}
      />
    </article>
  );
}

export function ShopsTable({ shops }: ShopsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-soft">
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-primary/15 bg-primary/[0.06]">
              <th className="w-10 px-3 py-3" aria-label="Expand" />
              <th className="w-10 px-2 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                #
              </th>
              <th className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Shop
              </th>
              <th className="hidden px-3 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground xl:table-cell">
                Category
              </th>
              <th className="hidden px-3 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground lg:table-cell">
                Area
              </th>
              <th className="hidden px-3 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground lg:table-cell">
                Distributor
              </th>
              <th className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Phone
              </th>
              <th className="w-12 px-2 py-3" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {shops.map((shop, index) => (
              <ShopDesktopRow key={shop.id} shop={shop} srNo={index + 1} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile accordion */}
      <div className="md:hidden">
        {shops.map((shop, index) => (
          <ShopMobileCard key={shop.id} shop={shop} srNo={index + 1} />
        ))}
      </div>
    </div>
  );
}

/** @deprecated Use ShopsTable */
export function ShopListItem({ shop, srNo }: { shop: ShopType; srNo: number }) {
  return <ShopMobileCard shop={shop} srNo={srNo} />;
}
