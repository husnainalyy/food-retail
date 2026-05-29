import { notFound } from "next/navigation";

import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { DistributorDetailClient } from "@/components/distributors/distributor-detail-client";
import { getSignedTeamPhotoUrl } from "@/lib/actions/team-photos";
import {
  getDistributorById,
  getDistributorShopHistory,
  getDistributorShops,
  getDistributorStaff,
} from "@/lib/queries/distributors";

type DistributorProfilePageProps = {
  params: { id: string };
};

export default async function DistributorProfilePage({ params }: DistributorProfilePageProps) {
  const distributor = await getDistributorById(params.id);
  if (!distributor) notFound();

  const [shops, staff, history, photoUrl] = await Promise.all([
    getDistributorShops(params.id),
    getDistributorStaff(params.id),
    getDistributorShopHistory(params.id),
    getSignedTeamPhotoUrl(distributor.photo_path),
  ]);

  return (
    <PageContainer size="narrow">
      <PageHeader
        title={distributor.name}
        description="Distributor profile"
        backHref="/distributors"
        backLabel="Team"
      />
      <DistributorDetailClient
        distributor={distributor}
        photoUrl={photoUrl}
        shops={shops}
        staff={staff}
        history={history}
      />
    </PageContainer>
  );
}
