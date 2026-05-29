"use client";

import { FormField } from "@/components/common/form-field";
import {
  ProfilePhotoUpload,
  buildPhotoFormData,
} from "@/components/common/profile-photo-upload";
import { SelectField } from "@/components/common/select-field";
import { STAFF_ROLES } from "@/lib/constants";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import type { StaffFormData } from "@/lib/team-types";
import type { StaffRole } from "@/types/database";

export type StaffFormValues = StaffFormData & {
  name: string;
  role: StaffRole;
};

type StaffFormProps = {
  values: StaffFormValues;
  onChange: (values: StaffFormValues) => void;
  distributors: DistributorRow[];
  photoUrl: string | null;
  photoFile: File | null;
  onPhotoFileChange: (file: File | null) => void;
  removePhoto: boolean;
  onRemovePhotoChange: (remove: boolean) => void;
};

export function StaffForm({
  values,
  onChange,
  distributors,
  photoUrl,
  photoFile,
  onPhotoFileChange,
  removePhoto,
  onRemovePhotoChange,
}: StaffFormProps) {
  function set<K extends keyof StaffFormValues>(key: K, value: StaffFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  return (
    <div className="space-y-5">
      <ProfilePhotoUpload
        photoUrl={photoUrl}
        file={photoFile}
        onFileChange={onPhotoFileChange}
        removeExisting={removePhoto}
        onRemoveExistingChange={onRemovePhotoChange}
      />

      <FormField
        id="staff-name"
        label="Name"
        hint="Required"
        inputProps={{
          value: values.name,
          onChange: (e) => set("name", e.target.value),
        }}
      />
      <SelectField
        id="staff-role"
        label="Role"
        value={values.role}
        onValueChange={(v) => set("role", v as StaffRole)}
        options={STAFF_ROLES.map((r) => ({ value: r.value, label: r.label }))}
      />
      <SelectField
        id="staff-distributor"
        label="Distributor"
        placeholder="Select distributor (optional)"
        hint="Choosing a distributor clears any “deleted distributor” label from a previous removal."
        value={values.distributor_id ?? undefined}
        onValueChange={(v) => set("distributor_id", v || null)}
        options={distributors.map((d) => ({ value: d.id, label: d.name }))}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="staff-phone"
          label="Phone"
          inputProps={{
            type: "tel",
            value: values.phone ?? "",
            onChange: (e) => set("phone", e.target.value),
            placeholder: "Optional",
          }}
        />
        <FormField
          id="staff-phone2"
          label="Secondary phone"
          inputProps={{
            type: "tel",
            value: values.phone_secondary ?? "",
            onChange: (e) => set("phone_secondary", e.target.value),
            placeholder: "Optional",
          }}
        />
      </div>
      <FormField
        id="staff-email"
        label="Email"
        inputProps={{
          type: "email",
          value: values.email ?? "",
          onChange: (e) => set("email", e.target.value),
          placeholder: "Optional",
        }}
      />
      <FormField
        id="staff-address"
        label="Address"
        multiline
        inputProps={{
          value: values.address ?? "",
          onChange: (e) => set("address", e.target.value),
          placeholder: "Optional",
        }}
      />
      <FormField
        id="staff-city"
        label="City"
        inputProps={{
          value: values.city ?? "",
          onChange: (e) => set("city", e.target.value),
          placeholder: "Optional",
        }}
      />
      <FormField
        id="staff-cnic"
        label="CNIC / ID"
        inputProps={{
          value: values.cnic ?? "",
          onChange: (e) => set("cnic", e.target.value),
          placeholder: "Optional",
        }}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="staff-emergency-contact"
          label="Emergency contact name"
          inputProps={{
            value: values.emergency_contact ?? "",
            onChange: (e) => set("emergency_contact", e.target.value),
            placeholder: "Optional",
          }}
        />
        <FormField
          id="staff-emergency-phone"
          label="Emergency phone"
          inputProps={{
            type: "tel",
            value: values.emergency_phone ?? "",
            onChange: (e) => set("emergency_phone", e.target.value),
            placeholder: "Optional",
          }}
        />
      </div>
      <FormField
        id="staff-notes"
        label="Notes"
        multiline
        inputProps={{
          value: values.notes ?? "",
          onChange: (e) => set("notes", e.target.value),
          placeholder: "Optional",
        }}
      />
    </div>
  );
}

export function staffToFormValues(row: StaffWithDistributor): StaffFormValues {
  return {
    name: row.name,
    role: row.role,
    distributor_id: row.distributor_id,
    phone: row.phone,
    phone_secondary: row.phone_secondary,
    email: row.email,
    address: row.address,
    city: row.city,
    cnic: row.cnic,
    emergency_contact: row.emergency_contact,
    emergency_phone: row.emergency_phone,
    notes: row.notes,
  };
}

export { buildPhotoFormData };
