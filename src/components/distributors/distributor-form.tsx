"use client";

import { FormField } from "@/components/common/form-field";
import {
  ProfilePhotoUpload,
  buildPhotoFormData,
} from "@/components/common/profile-photo-upload";
import type { DistributorFormData } from "@/lib/team-types";
import type { DistributorRow } from "@/lib/queries/distributors";

export type DistributorFormValues = DistributorFormData & {
  name: string;
};

type DistributorFormProps = {
  values: DistributorFormValues;
  onChange: (values: DistributorFormValues) => void;
  photoUrl: string | null;
  photoFile: File | null;
  onPhotoFileChange: (file: File | null) => void;
  removePhoto: boolean;
  onRemovePhotoChange: (remove: boolean) => void;
};

export function DistributorForm({
  values,
  onChange,
  photoUrl,
  photoFile,
  onPhotoFileChange,
  removePhoto,
  onRemovePhotoChange,
}: DistributorFormProps) {
  function set<K extends keyof DistributorFormValues>(key: K, value: DistributorFormValues[K]) {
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
        id="distributor-name"
        label="Name"
        hint="Required"
        inputProps={{
          value: values.name,
          onChange: (e) => set("name", e.target.value),
        }}
      />
      <FormField
        id="distributor-contact"
        label="Contact person"
        inputProps={{
          value: values.contact_person ?? "",
          onChange: (e) => set("contact_person", e.target.value),
          placeholder: "Optional",
        }}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="distributor-phone"
          label="Phone"
          inputProps={{
            type: "tel",
            value: values.phone ?? "",
            onChange: (e) => set("phone", e.target.value),
            placeholder: "Optional",
          }}
        />
        <FormField
          id="distributor-phone2"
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
        id="distributor-email"
        label="Email"
        inputProps={{
          type: "email",
          value: values.email ?? "",
          onChange: (e) => set("email", e.target.value),
          placeholder: "Optional",
        }}
      />
      <FormField
        id="distributor-address"
        label="Address"
        multiline
        inputProps={{
          value: values.address ?? "",
          onChange: (e) => set("address", e.target.value),
          placeholder: "Optional",
        }}
      />
      <FormField
        id="distributor-city"
        label="City"
        inputProps={{
          value: values.city ?? "",
          onChange: (e) => set("city", e.target.value),
          placeholder: "Optional",
        }}
      />
      <FormField
        id="distributor-notes"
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

export function distributorToFormValues(row: DistributorRow): DistributorFormValues {
  return {
    name: row.name,
    contact_person: row.contact_person,
    phone: row.phone,
    phone_secondary: row.phone_secondary,
    email: row.email,
    address: row.address,
    city: row.city,
    notes: row.notes,
  };
}

export { buildPhotoFormData };
