"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  SubAreaForm,
  subAreaValuesToPayload,
  type SubAreaFormValues,
} from "@/components/areas/sub-area-form";
import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import { createSubArea } from "@/lib/actions/areas";
import type { AreaRow } from "@/lib/queries/areas";

type AddSubAreaFormProps = {
  areas: AreaRow[];
  defaultAreaId?: string;
};

export function AddSubAreaForm({ areas, defaultAreaId }: AddSubAreaFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<SubAreaFormValues>({
    name: "",
    area_id: defaultAreaId ?? "",
    description: "",
    landmark: "",
    notes: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const result = await createSubArea(subAreaValuesToPayload(values));
    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    const back = values.area_id ? `/areas/${values.area_id}` : "/areas";
    router.push(back);
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      <SubAreaForm
        values={values}
        onChange={setValues}
        areas={areas}
        lockArea={!!defaultAreaId}
      />
      {error && <ErrorMessage message={error} />}
      <LoadingButton
        type="submit"
        loading={loading}
        loadingText="Creating…"
        disabled={areas.length === 0}
      >
        Create sub area
      </LoadingButton>
    </FormShell>
  );
}
