"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import {
  StaffForm,
  buildPhotoFormData,
  staffToFormValues,
  type StaffFormValues,
} from "@/components/distributors/staff-form";
import { FormerDistributorLabel } from "@/components/distributors/former-distributor-label";
import { updateStaff } from "@/lib/actions/staff";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import { getStaffDistributorDisplay } from "@/lib/staff-utils";

type EditStaffFormProps = {
  member: StaffWithDistributor;
  distributors: DistributorRow[];
  initialPhotoUrl: string | null;
};

export function EditStaffForm({
  member,
  distributors,
  initialPhotoUrl,
}: EditStaffFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<StaffFormValues>(staffToFormValues(member));
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    const result = await updateStaff(
      member.id,
      values,
      buildPhotoFormData(photoFile),
      removePhoto
    );
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push(`/staff/${member.id}`);
    router.refresh();
  }

  const distributorDisplay = getStaffDistributorDisplay(member);

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      {distributorDisplay.kind === "deleted" && (
        <p className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
          Current link: <FormerDistributorLabel display={distributorDisplay} /> — assign a new
          distributor below to restore shop visibility.
        </p>
      )}
      <StaffForm
        values={values}
        onChange={setValues}
        distributors={distributors}
        photoUrl={initialPhotoUrl}
        photoFile={photoFile}
        onPhotoFileChange={setPhotoFile}
        removePhoto={removePhoto}
        onRemovePhotoChange={setRemovePhoto}
      />
      {error && <ErrorMessage message={error} />}
      <LoadingButton type="submit" loading={loading} loadingText="Saving…">
        Save changes
      </LoadingButton>
    </FormShell>
  );
}
