"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  SubAreaForm,
  subAreaToFormValues,
  subAreaValuesToPayload,
  type SubAreaFormValues,
} from "@/components/areas/sub-area-form";
import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import { updateSubArea } from "@/lib/actions/areas";
import type { AreaRow, SubAreaRow } from "@/lib/queries/areas";

type EditSubAreaFormProps = {
  subArea: SubAreaRow;
  areas: AreaRow[];
};

export function EditSubAreaForm({ subArea, areas }: EditSubAreaFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<SubAreaFormValues>(() => subAreaToFormValues(subArea));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const parentId = subArea.area_id ?? "";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const result = await updateSubArea(subArea.id, subAreaValuesToPayload(values));
    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    router.push(parentId ? `/areas/${parentId}` : "/areas");
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      <SubAreaForm values={values} onChange={setValues} areas={areas} />
      {error && <ErrorMessage message={error} />}
      <LoadingButton type="submit" loading={loading} loadingText="Saving…">
        Save changes
      </LoadingButton>
    </FormShell>
  );
}
