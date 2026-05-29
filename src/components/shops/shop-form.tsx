"use client";

import { useMemo } from "react";

import { FormField } from "@/components/common/form-field";
import { SelectField } from "@/components/common/select-field";
import { LocationInput } from "@/components/shops/location-input";
import { ShopStaffPicker } from "@/components/shops/shop-staff-picker";
import {
  PhotoUpload,
  type PhotoPreview,
} from "@/components/shops/photo-upload";
import { SHOP_CATEGORIES } from "@/lib/constants";
import type { ShopFormData } from "@/lib/actions/shops";
import {
  getShopOrderBookers,
  getShopSalesmen,
} from "@/lib/shop-staff-utils";
import type { AreaWithSubAreas } from "@/lib/queries/areas";
import type { DistributorRow } from "@/lib/queries/distributors";
import type { ShopListItem } from "@/lib/queries/shops";
import type { StaffWithDistributor } from "@/lib/queries/staff";

export type ShopFormValues = ShopFormData & {
  latStr: string;
  lngStr: string;
  orderBookerIds: string[];
  salesmanIds: string[];
};

type ShopFormProps = {
  areas: AreaWithSubAreas[];
  distributors: DistributorRow[];
  staff: StaffWithDistributor[];
  values: ShopFormValues;
  onChange: (values: ShopFormValues) => void;
  photos: PhotoPreview[];
  onPhotosChange: (photos: PhotoPreview[]) => void;
};

export function shopToFormValues(shop?: ShopListItem | null): ShopFormValues {
  const assigned = shop?.assigned_staff ?? [];
  const orderBookers = getShopOrderBookers(assigned);
  const salesmen = getShopSalesmen(assigned);

  return {
    name: shop?.name ?? "",
    shopkeeper_name: shop?.shopkeeper_name ?? "",
    phone: shop?.phone ?? "",
    category: shop?.category ?? null,
    address: shop?.address ?? "",
    area_id: shop?.area_id ?? null,
    sub_area_id: shop?.sub_area_id ?? null,
    distributor_id: shop?.distributor_id ?? null,
    lat: shop?.lat ?? null,
    lng: shop?.lng ?? null,
    hint: shop?.hint ?? "",
    latStr: shop?.lat != null ? String(shop.lat) : "",
    lngStr: shop?.lng != null ? String(shop.lng) : "",
    orderBookerIds: orderBookers.map((s) => s.id),
    salesmanIds: salesmen.map((s) => s.id),
  };
}

export function formValuesToPayload(values: ShopFormValues): ShopFormData {
  const lat = values.latStr.trim() ? parseFloat(values.latStr) : null;
  const lng = values.lngStr.trim() ? parseFloat(values.lngStr) : null;
  return {
    name: values.name,
    shopkeeper_name: values.shopkeeper_name,
    phone: values.phone,
    category: values.category,
    address: values.address,
    area_id: values.area_id,
    sub_area_id: values.sub_area_id,
    distributor_id: values.distributor_id,
    lat: lat != null && !Number.isNaN(lat) ? lat : null,
    lng: lng != null && !Number.isNaN(lng) ? lng : null,
    hint: values.hint,
  };
}

export function ShopForm({
  areas,
  distributors,
  staff,
  values,
  onChange,
  photos,
  onPhotosChange,
}: ShopFormProps) {
  const subAreas = useMemo(() => {
    if (!values.area_id) return [];
    return areas.find((a) => a.id === values.area_id)?.sub_areas ?? [];
  }, [areas, values.area_id]);

  function update(patch: Partial<ShopFormValues>) {
    onChange({ ...values, ...patch });
  }

  function handleDistributorChange(distributorId: string | null) {
    update({
      distributor_id: distributorId,
      orderBookerIds: [],
      salesmanIds: [],
    });
  }

  return (
    <div className="min-w-0 space-y-5">
      <FormField
        id="shop-name"
        label="Shop name"
        inputProps={{
          value: values.name ?? "",
          onChange: (e) => update({ name: e.target.value }),
        }}
      />
      <FormField
        id="shopkeeper-name"
        label="Shopkeeper name"
        inputProps={{
          value: values.shopkeeper_name ?? "",
          onChange: (e) => update({ shopkeeper_name: e.target.value }),
        }}
      />
      <SelectField
        id="category"
        label="Category"
        placeholder="Select category"
        value={values.category ?? undefined}
        onValueChange={(v) =>
          update({ category: (v as ShopFormValues["category"]) ?? null })
        }
        options={SHOP_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
      />
      <FormField
        id="phone"
        label="Phone"
        inputProps={{
          value: values.phone ?? "",
          onChange: (e) => update({ phone: e.target.value }),
        }}
      />
      <FormField
        id="address"
        label="Address"
        multiline
        inputProps={{
          value: values.address ?? "",
          onChange: (e) => update({ address: e.target.value }),
        }}
      />
      <SelectField
        id="area"
        label="Area"
        placeholder="Select area"
        value={values.area_id ?? undefined}
        onValueChange={(v) => update({ area_id: v, sub_area_id: null })}
        options={areas.map((a) => ({ value: a.id, label: a.name }))}
      />
      <SelectField
        id="sub-area"
        label="Sub area"
        placeholder="Select sub area"
        value={values.sub_area_id ?? undefined}
        onValueChange={(v) => update({ sub_area_id: v })}
        options={subAreas.map((s) => ({ value: s.id, label: s.name }))}
        disabled={!values.area_id}
      />
      <SelectField
        id="distributor"
        label="Distributor"
        placeholder="Select distributor"
        value={values.distributor_id ?? undefined}
        onValueChange={handleDistributorChange}
        options={distributors.map((d) => ({ value: d.id, label: d.name }))}
      />
      <ShopStaffPicker
        staff={staff}
        distributorId={values.distributor_id ?? null}
        orderBookerIds={values.orderBookerIds}
        salesmanIds={values.salesmanIds}
        onOrderBookerIdsChange={(orderBookerIds) => update({ orderBookerIds })}
        onSalesmanIdsChange={(salesmanIds) => update({ salesmanIds })}
      />
      <LocationInput
        lat={values.latStr}
        lng={values.lngStr}
        onCoordsChange={(latStr, lngStr) => update({ latStr, lngStr })}
        onLatChange={(latStr) => update({ latStr })}
        onLngChange={(lngStr) => update({ lngStr })}
      />
      <FormField
        id="hint"
        label="Hint / description"
        multiline
        inputProps={{
          value: values.hint ?? "",
          onChange: (e) => update({ hint: e.target.value }),
          placeholder: 'e.g. "Next to Bilal Store"',
        }}
      />
      <PhotoUpload photos={photos} onChange={onPhotosChange} />
    </div>
  );
}
