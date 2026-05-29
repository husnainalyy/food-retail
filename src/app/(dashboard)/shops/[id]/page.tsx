import { notFound } from "next/navigation";

import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { ShopDetailClient } from "@/components/shops/shop-detail-client";
import {
  getDistributorHistory,
  getShopById,
  getShopPhotos,
  getShopStaffHistory,
  getSignedPhotoUrls,
} from "@/lib/queries/shops";

type ShopDetailPageProps = {
  params: { id: string };
};

export default async function ShopDetailPage({ params }: ShopDetailPageProps) {
  const [shop, distributorHistory, photoRows] = await Promise.all([
    getShopById(params.id),
    getDistributorHistory(params.id),
    getShopPhotos(params.id),
  ]);

  if (!shop) notFound();

  let shopStaffHistory: Awaited<ReturnType<typeof getShopStaffHistory>> = [];
  let shopStaffHistoryAvailable = true;

  try {
    shopStaffHistory = await getShopStaffHistory(params.id);
  } catch {
    shopStaffHistoryAvailable = false;
  }

  const signed = await getSignedPhotoUrls(photoRows.map((p) => p.storage_path));
  const photos = photoRows
    .map((row) => ({
      id: row.id,
      url: signed[row.storage_path] ?? "",
    }))
    .filter((p) => p.url);

  return (
    <PageContainer size="wide">
      <PageHeader
        title={shop.name || "Shop details"}
        description={[shop.area?.name, shop.sub_area?.name].filter(Boolean).join(" · ") || undefined}
        backHref="/shops"
        backLabel="Shops"
      />
      <ShopDetailClient
        shop={shop}
        photos={photos}
        distributorHistory={distributorHistory}
        shopStaffHistory={shopStaffHistory}
        shopStaffHistoryAvailable={shopStaffHistoryAvailable}
      />
    </PageContainer>
  );
}
