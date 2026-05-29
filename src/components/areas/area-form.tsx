"use client";

import { FormField } from "@/components/common/form-field";
import type { AreaFormData } from "@/lib/area-types";

export type AreaFormValues = Required<Pick<AreaFormData, "name">> &
  Omit<AreaFormData, "name"> & {
    name: string;
  };

type AreaFormProps = {
  values: AreaFormValues;
  onChange: (values: AreaFormValues) => void;
};

export function areaToFormValues(area: {
  name: string;
  code?: string | null;
  city?: string | null;
  region?: string | null;
  description?: string | null;
  notes?: string | null;
}): AreaFormValues {
  return {
    name: area.name,
    code: area.code ?? "",
    city: area.city ?? "",
    region: area.region ?? "",
    description: area.description ?? "",
    notes: area.notes ?? "",
  };
}

export function AreaForm({ values, onChange }: AreaFormProps) {
  function set<K extends keyof AreaFormValues>(key: K, value: AreaFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <header className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">Identity</h2>
          <p className="text-xs text-muted-foreground">How this territory appears across the app.</p>
        </header>
        <FormField
          id="area-name"
          label="Area name"
          hint="Required"
          inputProps={{
            value: values.name,
            onChange: (e) => set("name", e.target.value),
            placeholder: "e.g. Gulberg",
            autoFocus: true,
            required: true,
          }}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="area-code"
            label="Code"
            hint="Short ID for reports"
            inputProps={{
              value: values.code ?? "",
              onChange: (e) => set("code", e.target.value),
              placeholder: "LHR-GLB",
            }}
          />
          <FormField
            id="area-city"
            label="City"
            inputProps={{
              value: values.city ?? "",
              onChange: (e) => set("city", e.target.value),
              placeholder: "Lahore",
            }}
          />
        </div>
        <FormField
          id="area-region"
          label="Region / province"
          inputProps={{
            value: values.region ?? "",
            onChange: (e) => set("region", e.target.value),
            placeholder: "Punjab",
          }}
        />
      </section>

      <section className="space-y-4 border-t border-border/50 pt-8">
        <header className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">Details</h2>
          <p className="text-xs text-muted-foreground">Optional context for your field team.</p>
        </header>
        <FormField
          id="area-description"
          label="Description"
          multiline
          inputProps={{
            value: values.description ?? "",
            onChange: (e) => set("description", e.target.value),
            placeholder: "Streets, blocks, or landmarks covered…",
          }}
        />
        <FormField
          id="area-notes"
          label="Internal notes"
          multiline
          inputProps={{
            value: values.notes ?? "",
            onChange: (e) => set("notes", e.target.value),
            placeholder: "Coverage priorities, contacts…",
          }}
        />
      </section>
    </div>
  );
}
