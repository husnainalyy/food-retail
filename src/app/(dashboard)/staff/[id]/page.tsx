import { notFound } from "next/navigation";

import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { StaffDetailClient } from "@/components/distributors/staff-detail-client";
import { getSignedTeamPhotoUrl } from "@/lib/actions/team-photos";
import { getStaffById, getStaffShops } from "@/lib/queries/staff";

type StaffProfilePageProps = {
  params: { id: string };
};

export default async function StaffProfilePage({ params }: StaffProfilePageProps) {
  const member = await getStaffById(params.id);
  if (!member) notFound();

  const [shops, photoUrl] = await Promise.all([
    getStaffShops(member.distributor_id),
    getSignedTeamPhotoUrl(member.photo_path),
  ]);

  return (
    <PageContainer size="narrow">
      <PageHeader
        title={member.name}
        description="Staff profile"
        backHref="/distributors"
        backLabel="Team"
      />
      <StaffDetailClient member={member} photoUrl={photoUrl} shops={shops} />
    </PageContainer>
  );
}
