"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChevronRight,
  Layers,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { deleteArea } from "@/lib/actions/areas";
import type { AreaWithSubAreas } from "@/lib/queries/areas";
import { cn } from "@/lib/utils";

type AreaCardProps = {
  area: AreaWithSubAreas;
};

export function AreaCard({ area }: AreaCardProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const location = [area.city, area.region].filter(Boolean).join(", ");
  const subCount = area.sub_areas.length;

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    const result = await deleteArea(area.id);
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
      <article
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card",
          "shadow-[0_1px_2px_hsl(162_32%_11%/0.04),0_8px_24px_hsl(162_32%_11%/0.05)]",
          "transition-[transform,box-shadow,border-color] duration-200",
          "hover:-translate-y-0.5 hover:border-sky-500/25 hover:shadow-[0_12px_32px_hsl(199_89%_48%/0.1)]"
        )}
      >
        <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-sky-400 to-sky-600/80" aria-hidden />

        <Link
          href={`/areas/${area.id}`}
          className="flex flex-1 flex-col gap-4 p-5 pl-6"
        >
          <div className="flex items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-sky-600/5 text-sky-700 ring-1 ring-sky-500/20">
              <MapPin className="size-5" strokeWidth={2} aria-hidden />
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold leading-tight text-foreground group-hover:text-sky-900">
                  {area.name}
                </h2>
                {area.code && (
                  <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-muted-foreground">
                    {area.code}
                  </span>
                )}
              </div>
              {location ? (
                <p className="mt-1 text-sm text-muted-foreground">{location}</p>
              ) : (
                <p className="mt-1 text-sm italic text-muted-foreground/80">No location set</p>
              )}
            </div>
            <ChevronRight
              className="size-5 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-600"
              aria-hidden
            />
          </div>

          {area.description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {area.description}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-4">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                subCount > 0
                  ? "bg-sky-500/10 text-sky-800"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Layers className="size-3.5" aria-hidden />
              {subCount === 0
                ? "No sub-zones"
                : `${subCount} sub-zone${subCount === 1 ? "" : "s"}`}
            </span>
          </div>
        </Link>

        <div className="flex border-t border-border/60 bg-muted/20">
          <Link
            href={`/areas/${area.id}/edit`}
            className="flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            onClick={(e) => e.stopPropagation()}
          >
            <Pencil className="size-3.5" aria-hidden />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex flex-1 items-center justify-center gap-2 border-l border-border/60 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
          >
            <Trash2 className="size-3.5" aria-hidden />
            Delete
          </button>
        </div>
      </article>

      {error && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete area?"
        description={`"${area.name}" and its sub-zones will be removed. Shops linked to this area may lose their assignment.`}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}
