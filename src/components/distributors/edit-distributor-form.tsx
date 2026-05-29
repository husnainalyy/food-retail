"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import {
  DistributorForm,
  buildPhotoFormData,
  distributorToFormValues,
  type DistributorFormValues,
} from "@/components/distributors/distributor-form";
import { updateDistributor } from "@/lib/actions/distributors";
import type { DistributorRow } from "@/lib/queries/distributors";

type EditDistributorFormProps = {
  distributor: DistributorRow;
  initialPhotoUrl: string | null;
};

export function EditDistributorForm({
  distributor,
  initialPhotoUrl,
}: EditDistributorFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<DistributorFormValues>(
    distributorToFormValues(distributor)
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    const result = await updateDistributor(
      distributor.id,
      values,
      buildPhotoFormData(photoFile),
      removePhoto
    );
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push(`/distributors/${distributor.id}`);
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      <DistributorForm
        values={values}
        onChange={setValues}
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
