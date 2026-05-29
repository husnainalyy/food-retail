"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Navigation, Trash2 } from "lucide-react";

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

type ShopListItemProps = {
  shop: ShopType;
  srNo: number;
};

function StaffChips({ names, emptyLabel }: { names: string[]; emptyLabel: string }) {
  if (names.length === 0) {
    return <span className="text-sm text-muted-foreground">{emptyLabel}</span>;
  }
  return (
    <ul className="flex flex-wrap gap-1.5">
      {names.map((name) => (
        <li
          key={name}
          className="rounded-md bg-muted/80 px-2 py-0.5 text-xs font-medium text-foreground"
        >
          {name}
        </li>
      ))}
    </ul>
  );
}

export function ShopListItem({ shop, srNo }: ShopListItemProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapsNavUrl = getMapsDirectionsUrl(shop.lat, shop.lng);
  const orderBookers = getShopOrderBookers(shop.assigned_staff);
  const salesmen = getShopSalesmen(shop.assigned_staff);

  async function handleExpand() {
    const next = !expanded;
    setExpanded(next);
    if (next && photoUrls.length === 0) {
      setLoadingPhotos(true);
      const photos = await fetchShopPhotoUrls(shop.id);
      setPhotoUrls(photos.map((p) => p.url).filter(Boolean) as string[]);
      setLoadingPhotos(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteShop(shop.id);
    setDeleting(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setConfirmOpen(false);
    router.refresh();
  }

  return (
    <>
      <article className="border-b border-border/80 bg-card last:border-b-0">
        <div className="flex items-stretch">
          <div className="grid min-w-0 flex-1 grid-cols-[2.5rem_1fr_auto_auto] items-center gap-2 px-3 py-4 sm:grid-cols-[3rem_minmax(0,1.4fr)_minmax(0,1fr)_5rem_6rem] sm:gap-3 sm:px-4">
            <span className="text-sm tabular-nums text-muted-foreground">{srNo}</span>
            <Link
              href={`/shops/${shop.id}`}
              className="min-w-0 truncate font-semibold text-foreground hover:text-primary"
            >
              {shop.name || "Unnamed shop"}
            </Link>
            <span className="hidden truncate text-sm text-muted-foreground sm:block">
              {shop.shopkeeper_name || "—"}
            </span>
            <span className="hidden text-sm sm:block">{shop.category ?? "—"}</span>
            <span className="truncate text-sm text-muted-foreground">
              {formatPhone(shop.phone)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleExpand}
            className="flex min-w-[2.75rem] items-center justify-center border-l border-border/50 text-muted-foreground hover:bg-muted/40"
            aria-expanded={expanded}
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            <ChevronDown
              className={cn("size-4 transition-transform", expanded && "rotate-180")}
              aria-hidden
            />
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex min-w-[2.75rem] items-center justify-center border-l border-border/50 text-muted-foreground hover:bg-destructive/5 hover:text-destructive"
            aria-label="Delete shop"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>

        {expanded && (
          <div className="border-t border-border/60 bg-muted/15 px-3 py-4 sm:px-4">
            <div className="space-y-4">
              {loadingPhotos ? (
                <p className="text-sm text-muted-foreground">Loading photos…</p>
              ) : photoUrls.length > 0 ? (
                <ShopPhotoGrid>
                  {photoUrls.map((url) => (
                    <div key={url} className={shopPhotoTileClass}>
                      <Image
                        src={url}
                        alt="Shop"
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 33vw, 20vw"
                        unoptimized
                      />
                    </div>
                  ))}
                </ShopPhotoGrid>
              ) : null}

              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Shopkeeper
                  </dt>
                  <dd className="mt-1 break-words text-sm text-foreground">
                    {shop.shopkeeper_name || "—"}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Area
                  </dt>
                  <dd className="mt-1 break-words text-sm text-foreground">
                    {[shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ") ||
                      "—"}
                  </dd>
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <dt className="text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Address
                  </dt>
                  <dd className="mt-1 break-words text-sm text-foreground">
                    {shop.address || "—"}
                  </dd>
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <dt className="text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Hint
                  </dt>
                  <dd className="mt-1 break-words text-sm text-foreground">
                    {shop.hint || "—"}
                  </dd>
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <dt className="text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Distributor
                  </dt>
                  <dd className="mt-1 break-words text-sm font-medium text-foreground">
                    {shop.distributor?.name ?? "—"}
                  </dd>
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <dt className="mb-1.5 text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Order booker
                  </dt>
                  <dd>
                    <StaffChips
                      names={orderBookers.map((s) => s.name)}
                      emptyLabel="None assigned"
                    />
                  </dd>
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <dt className="mb-1.5 text-[0.6875rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Salesman
                  </dt>
                  <dd>
                    <StaffChips
                      names={salesmen.map((s) => s.name)}
                      emptyLabel="None assigned"
                    />
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2 border-t border-border/50 pt-4 sm:flex-row">
                {mapsNavUrl && (
                  <a
                    href={mapsNavUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "min-h-11 w-full justify-center gap-2 sm:flex-1"
                    )}
                  >
                    <Navigation className="size-4" aria-hidden />
                    Navigate
                  </a>
                )}
                <Link
                  href={`/shops/${shop.id}`}
                  className={cn(
                    buttonVariants({ size: "sm" }),
                    "min-h-11 w-full justify-center sm:flex-1"
                  )}
                >
                  View full details
                </Link>
              </div>
            </div>
          </div>
        )}
      </article>

      {error && (
        <p className="px-4 py-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        description={`Are you sure you want to delete "${shop.name || "this shop"}"? This cannot be undone.`}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}
