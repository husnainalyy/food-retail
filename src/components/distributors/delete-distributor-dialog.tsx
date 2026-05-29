"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  deleteDistributor,
  type DeleteDistributorMode,
} from "@/lib/actions/distributors";

type DeleteDistributorDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  distributorId: string;
  distributorName: string;
  staffCount: number;
  shopCount?: number;
  onSuccess: () => void;
};

export function DeleteDistributorDialog({
  open,
  onOpenChange,
  distributorId,
  distributorName,
  staffCount,
  shopCount = 0,
  onSuccess,
}: DeleteDistributorDialogProps) {
  const [loading, setLoading] = useState<DeleteDistributorMode | "simple" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runDelete(mode: DeleteDistributorMode | "simple") {
    setError(null);
    setLoading(mode);
    const deleteMode = mode === "simple" ? "distributor_only" : mode;
    const result = await deleteDistributor(distributorId, deleteMode);
    setLoading(null);

    if (!result.success) {
      setError(result.error);
      return;
    }

    onOpenChange(false);
    onSuccess();
  }

  const shopNote =
    shopCount > 0
      ? ` ${shopCount} shop${shopCount === 1 ? "" : "s"} will be unassigned from this distributor.`
      : "";

  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent showCloseButton={!loading}>
        <DialogHeader>
          <DialogTitle>Delete {distributorName}?</DialogTitle>
          <DialogDescription>
            This cannot be undone.{shopNote}
            {staffCount > 0
              ? ` ${staffCount} staff member${staffCount === 1 ? "" : "s"} linked — choose below.`
              : " No staff are linked."}
          </DialogDescription>
          {error && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </DialogHeader>

        <DialogFooter className="mt-2 flex-col gap-2 border-0 bg-transparent p-0 sm:flex-col sm:items-stretch">
          {staffCount > 0 ? (
            <>
              <Button
                type="button"
                variant="destructive"
                disabled={!!loading}
                onClick={() => runDelete("with_staff")}
                className="min-h-11 w-full"
              >
                {loading === "with_staff"
                  ? "Deleting…"
                  : `Delete distributor & ${staffCount} staff`}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!!loading}
                onClick={() => runDelete("distributor_only")}
                className="min-h-11 w-full"
              >
                {loading === "distributor_only"
                  ? "Deleting…"
                  : "Delete distributor only — keep staff"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Staff will show &quot;{distributorName}&quot; as a deleted distributor until you
                assign them elsewhere.
              </p>
            </>
          ) : (
            <Button
              type="button"
              variant="destructive"
              disabled={!!loading}
              onClick={() => runDelete("simple")}
              className="min-h-11 w-full"
            >
              {loading === "simple" ? "Deleting…" : "Delete distributor"}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            disabled={!!loading}
            onClick={() => onOpenChange(false)}
            className="min-h-11 w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
