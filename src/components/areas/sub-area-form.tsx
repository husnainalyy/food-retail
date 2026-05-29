"use client";

import { FormField } from "@/components/common/form-field";
import { SelectField } from "@/components/common/select-field";
import type { SubAreaFormData } from "@/lib/area-types";
import type { AreaRow } from "@/lib/queries/areas";

export type SubAreaFormValues = {
  name: string;
  area_id: string;
  description: string;
  landmark: string;
  notes: string;
};

type SubAreaFormProps = {
  values: SubAreaFormValues;
  onChange: (values: SubAreaFormValues) => void;
  areas: AreaRow[];
  lockArea?: boolean;
};

function areaLabel(area: AreaRow) {
  if (area.city?.trim()) return `${area.name} · ${area.city}`;
  if (area.code?.trim()) return `${area.name} (${area.code})`;
  return area.name;
}

export function subAreaToFormValues(
  sub: {
    name: string;
    area_id: string | null;
    description?: string | null;
    landmark?: string | null;
    notes?: string | null;
  },
  fallbackAreaId = ""
): SubAreaFormValues {
  return {
    name: sub.name,
    area_id: sub.area_id ?? fallbackAreaId,
    description: sub.description ?? "",
    landmark: sub.landmark ?? "",
    notes: sub.notes ?? "",
  };
}

export function SubAreaForm({ values, onChange, areas, lockArea }: SubAreaFormProps) {
  function set<K extends keyof SubAreaFormValues>(key: K, value: SubAreaFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  const areaOptions = areas.map((a) => ({ value: a.id, label: areaLabel(a) }));

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <header className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">Placement</h2>
          <p className="text-xs text-muted-foreground">Which territory this sub-zone belongs to.</p>
        </header>
        <SelectField
          id="parent-area"
          label="Parent area"
          placeholder="Select area"
          value={values.area_id || undefined}
          onValueChange={(v) => set("area_id", v ?? "")}
          options={areaOptions}
          disabled={areas.length === 0 || lockArea}
          hint={lockArea ? "Parent area is fixed on this page." : undefined}
        />
        <FormField
          id="sub-area-name"
          label="Sub area name"
          hint="Required"
          inputProps={{
            value: values.name,
            onChange: (e) => set("name", e.target.value),
            placeholder: "e.g. Block C",
            disabled: areas.length === 0,
            required: true,
          }}
        />
      </section>

      <section className="space-y-4 border-t border-border/50 pt-8">
        <header className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">Field guidance</h2>
          <p className="text-xs text-muted-foreground">Helps staff find shops in this zone.</p>
        </header>
        <FormField
          id="sub-landmark"
          label="Landmark"
          inputProps={{
            value: values.landmark,
            onChange: (e) => set("landmark", e.target.value),
            placeholder: "Near Liberty Roundabout",
            disabled: areas.length === 0,
          }}
        />
        <FormField
          id="sub-description"
          label="Description"
          multiline
          inputProps={{
            value: values.description,
            onChange: (e) => set("description", e.target.value),
            placeholder: "Streets or blocks included…",
            disabled: areas.length === 0,
          }}
        />
        <FormField
          id="sub-notes"
          label="Internal notes"
          multiline
          inputProps={{
            value: values.notes,
            onChange: (e) => set("notes", e.target.value),
            placeholder: "Coverage notes",
            disabled: areas.length === 0,
          }}
        />
      </section>
    </div>
  );
}

export function subAreaValuesToPayload(values: SubAreaFormValues): SubAreaFormData {
  return {
    name: values.name,
    area_id: values.area_id,
    description: values.description,
    landmark: values.landmark,
    notes: values.notes,
  };
}
