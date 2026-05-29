"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Layers,
  MapPin,
  Navigation,
  Pencil,
  Plus,
  StickyNote,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { deleteArea, deleteSubArea } from "@/lib/actions/areas";
import type { AreaWithSubAreas } from "@/lib/queries/areas";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DeleteTarget =
  | { type: "area"; id: string; name: string }
  | { type: "sub_area"; id: string; name: string }
  | null;

type AreaDetailClientProps = {
  area: AreaWithSubAreas;
};

function DetailBlock({
  label,
  children,
  icon: Icon,
}: {
  label: string;
  children: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-5">
      <div className="mb-2 flex items-center gap-2">
        {Icon && <Icon className="size-4 text-muted-foreground" aria-hidden />}
        <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
      </div>
      <div className="text-sm leading-relaxed text-foreground/90">{children}</div>
    </div>
  );
}

export function AreaDetailClient({ area }: AreaDetailClientProps) {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const location = [area.city, area.region].filter(Boolean).join(" · ");

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);

    const result =
      deleteTarget.type === "area"
        ? await deleteArea(deleteTarget.id)
        : await deleteSubArea(deleteTarget.id);

    setDeleting(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setDeleteTarget(null);
    if (deleteTarget.type === "area") {
      router.push("/areas");
    } else {
      router.refresh();
    }
  }

  const deleteDescription =
    deleteTarget?.type === "area"
      ? `"${area.name}" and all sub-zones will be permanently removed.`
      : deleteTarget
        ? `Remove "${deleteTarget.name}" from this territory?`
        : "";

  return (
    <>
      {/* Hero */}
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-sky-500/[0.08] via-card to-card p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full bg-sky-400/20 blur-3xl"
          aria-hidden
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/25">
              <MapPin className="size-7" strokeWidth={1.75} aria-hidden />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {area.code && (
                  <span className="rounded-lg bg-white/80 px-2.5 py-1 font-mono text-xs font-semibold text-sky-900 shadow-sm ring-1 ring-border/60">
                    {area.code}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-2.5 py-1 text-xs font-semibold text-sky-800">
                  <Layers className="size-3.5" aria-hidden />
                  {area.sub_areas.length} sub-zone{area.sub_areas.length === 1 ? "" : "s"}
                </span>
              </div>
              {location && (
                <p className="mt-2 flex items-center gap-1.5 text-[0.9375rem] text-muted-foreground">
                  <MapPin className="size-4 shrink-0 opacity-70" aria-hidden />
                  {location}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDeleteTarget({ type: "area", id: area.id, name: area.name })}
            className="inline-flex min-h-10 items-center gap-2 self-start rounded-xl border border-destructive/20 px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive/5"
          >
            <Trash2 className="size-4" aria-hidden />
            Delete area
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <DetailBlock label="Description" icon={MapPin}>
            {area.description || (
              <span className="text-muted-foreground">No description yet.</span>
            )}
          </DetailBlock>
          {(area.notes || !area.description) && (
            <DetailBlock label="Internal notes" icon={StickyNote}>
              {area.notes || (
                <span className="text-muted-foreground">No notes.</span>
              )}
            </DetailBlock>
          )}
        </div>

        <section className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-foreground">Sub-zones</h2>
            <Link
              href={`/areas/sub-areas/add?area=${area.id}`}
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1.5")}
            >
              <Plus className="size-4" />
              Add
            </Link>
          </div>

          {area.sub_areas.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/20 px-6 py-14 text-center">
              <Layers className="mb-3 size-10 text-muted-foreground/40" aria-hidden />
              <p className="font-medium text-foreground">No sub-zones yet</p>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                Break this territory into blocks, markets, or streets for finer shop grouping.
              </p>
              <Link
                href={`/areas/sub-areas/add?area=${area.id}`}
                className={cn(buttonVariants({ size: "sm" }), "mt-5 min-h-10")}
              >
                Add first sub-zone
              </Link>
            </div>
          ) : (
            <ul className="space-y-2">
              {area.sub_areas.map((sub) => (
                <li
                  key={sub.id}
                  className="group flex items-stretch overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors hover:border-sky-500/20 hover:bg-card"
                >
                  <div className="min-w-0 flex-1 px-4 py-4 sm:px-5">
                    <p className="font-semibold text-foreground">{sub.name}</p>
                    {(sub.landmark || sub.description) && (
                      <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
                        <Navigation className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                        <span>
                          {[sub.landmark, sub.description].filter(Boolean).join(" — ")}
                        </span>
                      </p>
                    )}
                    {sub.notes && (
                      <p className="mt-1.5 text-xs text-muted-foreground/90">{sub.notes}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-col border-l border-border/60 sm:flex-row">
                    <Link
                      href={`/areas/sub-areas/${sub.id}/edit`}
                      className="flex flex-1 items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                      <span className="hidden sm:inline">Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          type: "sub_area",
                          id: sub.id,
                          name: sub.name,
                        })
                      }
                      className="flex flex-1 items-center justify-center border-t border-border/60 px-4 py-3 text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive sm:border-l sm:border-t-0"
                      aria-label={`Delete ${sub.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {error && (
        <p className="mt-4 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={deleteTarget?.type === "area" ? "Delete area?" : "Delete sub-zone?"}
        description={deleteDescription}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </>
  );
}
