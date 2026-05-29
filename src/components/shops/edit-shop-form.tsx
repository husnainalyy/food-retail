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
import {
  deleteShopPhoto,
  updateShop,
  uploadShopPhotos,
} from "@/lib/actions/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";
import type { AreaWithSubAreas } from "@/lib/queries/areas";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { ShopListItem } from "@/lib/queries/shops";

type EditShopFormProps = {
  shop: ShopListItem;
  areas: AreaWithSubAreas[];
  distributors: DistributorRow[];
  staff: StaffWithDistributor[];
  initialPhotos: PhotoPreview[];
};

export function EditShopForm({
  shop,
  areas,
  distributors,
  staff,
  initialPhotos,
}: EditShopFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ShopFormValues>(() => shopToFormValues(shop));
  const [photos, setPhotos] = useState<PhotoPreview[]>(initialPhotos);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const updateResult = await updateShop(shop.id, formValuesToPayload(values));
    if (!updateResult.success) {
      setLoading(false);
      setError(updateResult.error);
      return;
    }

    const staffResult = await syncShopStaff(
      shop.id,
      values.distributor_id ?? null,
      values.orderBookerIds,
      values.salesmanIds
    );
    if (!staffResult.success) {
      setLoading(false);
      setError(staffResult.error);
      return;
    }

    const currentExistingIds = new Set(
      photos.filter((p) => p.isExisting).map((p) => p.id)
    );
    const removed = initialPhotos.filter(
      (p) => p.isExisting && p.storagePath && !currentExistingIds.has(p.id)
    );

    for (const photo of removed) {
      if (!photo.storagePath) continue;
      const delResult = await deleteShopPhoto(
        photo.id,
        photo.storagePath,
        shop.id
      );
      if (!delResult.success) {
        setLoading(false);
        setError(delResult.error);
        return;
      }
    }

    const newFiles = getNewPhotoFiles(photos);
    if (newFiles.length > 0) {
      const formData = new FormData();
      newFiles.forEach((file) => formData.append("photos", file));
      const uploadResult = await uploadShopPhotos(shop.id, formData);
      if (!uploadResult.success) {
        setLoading(false);
        setError(uploadResult.error);
        return;
      }
    }

    setLoading(false);
    router.push(`/shops/${shop.id}`);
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
        Save changes
      </LoadingButton>
    </FormShell>
  );
}
