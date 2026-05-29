"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AreaForm, type AreaFormValues } from "@/components/areas/area-form";
import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import { createArea } from "@/lib/actions/areas";

const emptyValues: AreaFormValues = {
  name: "",
  code: "",
  city: "",
  region: "",
  description: "",
  notes: "",
};

export function AddAreaForm() {
  const router = useRouter();
  const [values, setValues] = useState<AreaFormValues>(emptyValues);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const result = await createArea(values);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    router.push(result.id ? `/areas/${result.id}` : "/areas");
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      <AreaForm values={values} onChange={setValues} />
      {error && <ErrorMessage message={error} />}
      <LoadingButton type="submit" loading={loading} loadingText="Creating…">
        Create area
      </LoadingButton>
    </FormShell>
  );
}
