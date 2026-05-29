"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import {
  DistributorForm,
  buildPhotoFormData,
  type DistributorFormValues,
} from "@/components/distributors/distributor-form";
import { createDistributor } from "@/lib/actions/distributors";

const emptyValues: DistributorFormValues = {
  name: "",
  contact_person: "",
  phone: "",
  phone_secondary: "",
  email: "",
  address: "",
  city: "",
  notes: "",
};

export function AddDistributorForm() {
  const router = useRouter();
  const [values, setValues] = useState<DistributorFormValues>(emptyValues);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    const result = await createDistributor(values, buildPhotoFormData(photoFile));
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push(result.id ? `/distributors/${result.id}` : "/distributors");
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      <DistributorForm
        values={values}
        onChange={setValues}
        photoUrl={null}
        photoFile={photoFile}
        onPhotoFileChange={setPhotoFile}
        removePhoto={removePhoto}
        onRemovePhotoChange={setRemovePhoto}
      />
      {error && <ErrorMessage message={error} />}
      <LoadingButton type="submit" loading={loading} loadingText="Saving…">
        Save distributor
      </LoadingButton>
    </FormShell>
  );
}
