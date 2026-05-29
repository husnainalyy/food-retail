import { notFound } from "next/navigation";

import { EditShopForm } from "@/components/shops/edit-shop-form";
import type { PhotoPreview } from "@/components/shops/photo-upload";
import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { getAreasWithSubAreas } from "@/lib/queries/areas";
import { getDistributors } from "@/lib/queries/distributors";
import {
  getShopById,
  getShopPhotos,
  getSignedPhotoUrls,
} from "@/lib/queries/shops";
import { getStaff } from "@/lib/queries/staff";

type EditShopPageProps = {
  params: { id: string };
};

export default async function EditShopPage({ params }: EditShopPageProps) {
  const [shop, areas, distributors, staff, photoRows] = await Promise.all([
    getShopById(params.id),
    getAreasWithSubAreas(),
    getDistributors(),
    getStaff(),
    getShopPhotos(params.id),
  ]);

  if (!shop) notFound();

  const signed = await getSignedPhotoUrls(photoRows.map((p) => p.storage_path));
  const initialPhotos: PhotoPreview[] = photoRows.map((row) => ({
    id: row.id,
    url: signed[row.storage_path] ?? "",
    isExisting: true,
    storagePath: row.storage_path,
  }));

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Edit shop"
        description={shop.name || "Update shop record"}
        backHref={`/shops/${shop.id}`}
        backLabel="Shop details"
      />
      <div className="surface-elevated min-w-0 overflow-hidden p-5 sm:p-6">
        <EditShopForm
          shop={shop}
          areas={areas}
          distributors={distributors}
          staff={staff}
          initialPhotos={initialPhotos.filter((p) => p.url)}
        />
      </div>
    </PageContainer>
  );
}
