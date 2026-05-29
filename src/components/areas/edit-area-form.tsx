"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AreaForm, areaToFormValues, type AreaFormValues } from "@/components/areas/area-form";
import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import { updateArea } from "@/lib/actions/areas";
import type { AreaRow } from "@/lib/queries/areas";

type EditAreaFormProps = {
  area: AreaRow;
};

export function EditAreaForm({ area }: EditAreaFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<AreaFormValues>(() => areaToFormValues(area));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const result = await updateArea(area.id, values);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    router.push(`/areas/${area.id}`);
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit}>
      <AreaForm values={values} onChange={setValues} />
      {error && <ErrorMessage message={error} />}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <LoadingButton type="submit" loading={loading} loadingText="Saving…" className="sm:min-w-[140px]">
          Save changes
        </LoadingButton>
      </div>
    </FormShell>
  );
}
