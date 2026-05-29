"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorMessage } from "@/components/common/error-message";
import { FormShell } from "@/components/common/form-shell";
import { LoadingButton } from "@/components/common/loading-button";
import {
  ShopForm,
  formValuesToPayload,
  shopToFormValues,
  type ShopFormValues,
} from "@/components/shops/shop-form";
import {
  getNewPhotoFiles,
  type PhotoPreview,
} from "@/components/shops/photo-upload";
import { syncShopStaff } from "@/lib/actions/shop-staff";
import { createShop, uploadShopPhotos } from "@/lib/actions/shops";
import type { AreaWithSubAreas } from "@/lib/queries/areas";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { StaffWithDistributor } from "@/lib/queries/staff";

type AddShopFormProps = {
  areas: AreaWithSubAreas[];
  distributors: DistributorRow[];
  staff: StaffWithDistributor[];
};

export function AddShopForm({ areas, distributors, staff }: AddShopFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ShopFormValues>(shopToFormValues());
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const result = await createShop(formValuesToPayload(values));

    if (!result.success) {
      setLoading(false);
      setError(result.error);
      return;
    }

    const shopId = result.id;
    if (!shopId) {
      setLoading(false);
      router.push("/shops");
      router.refresh();
      return;
    }

    const staffResult = await syncShopStaff(
      shopId,
      values.distributor_id ?? null,
      values.orderBookerIds,
      values.salesmanIds
    );
    if (!staffResult.success) {
      setLoading(false);
      setError(staffResult.error);
      return;
    }

    const files = getNewPhotoFiles(photos);

    if (files.length > 0) {
      const formData = new FormData();
      files.forEach((file) => formData.append("photos", file));
      const uploadResult = await uploadShopPhotos(shopId, formData);
      if (!uploadResult.success) {
        setLoading(false);
        setError(uploadResult.error);
        return;
      }
    }

    setLoading(false);
    router.push("/shops");
    router.refresh();
  }

  return (
    <FormShell loading={loading} onSubmit={handleSubmit} className="space-y-6">
      <ShopForm
        areas={areas}
        distributors={distributors}
        staff={staff}
        values={values}
        onChange={setValues}
        photos={photos}
        onPhotosChange={setPhotos}
      />
      {error && <ErrorMessage message={error} />}
      <LoadingButton type="submit" loading={loading} loadingText="Saving…">
        Save shop
      </LoadingButton>
    </FormShell>
  );
}
