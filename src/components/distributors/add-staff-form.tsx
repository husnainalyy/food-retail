"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import {
  StaffForm,
  buildPhotoFormData,
  type StaffFormValues,
} from "@/components/distributors/staff-form";
import { createStaff } from "@/lib/actions/staff";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { StaffRole } from "@/types/database";

type AddStaffFormProps = {
  distributors: DistributorRow[];
};

const emptyValues: StaffFormValues = {
  name: "",
  role: "OB" as StaffRole,
  distributor_id: null,
  phone: "",
  phone_secondary: "",
  email: "",
  address: "",
  city: "",
  cnic: "",
  emergency_contact: "",
  emergency_phone: "",
  notes: "",
};

export function AddStaffForm({ distributors }: AddStaffFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<StaffFormValues>(emptyValues);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    const result = await createStaff(values, buildPhotoFormData(photoFile));
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push(result.id ? `/staff/${result.id}` : "/distributors");
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      <StaffForm
        values={values}
        onChange={setValues}
        distributors={distributors}
        photoUrl={null}
        photoFile={photoFile}
        onPhotoFileChange={setPhotoFile}
        removePhoto={removePhoto}
        onRemovePhotoChange={setRemovePhoto}
      />
      {error && <ErrorMessage message={error} />}
      <LoadingButton type="submit" loading={loading} loadingText="Saving…">
        Save staff
      </LoadingButton>
    </FormShell>
  );
}
