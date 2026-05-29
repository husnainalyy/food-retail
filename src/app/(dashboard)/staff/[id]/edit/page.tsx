import { notFound } from "next/navigation";

import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { EditStaffForm } from "@/components/distributors/edit-staff-form";
import { getSignedTeamPhotoUrl } from "@/lib/actions/team-photos";
import { getDistributors } from "@/lib/queries/distributors";
import { getStaffById } from "@/lib/queries/staff";

type EditStaffPageProps = {
  params: { id: string };
};

export default async function EditStaffPage({ params }: EditStaffPageProps) {
  const [member, distributors] = await Promise.all([
    getStaffById(params.id),
    getDistributors(),
  ]);

  if (!member) notFound();

  const photoUrl = await getSignedTeamPhotoUrl(member.photo_path);

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Edit staff"
        backHref={`/staff/${params.id}`}
        backLabel="Profile"
      />
      <div className="surface-elevated p-5 sm:p-6">
        <EditStaffForm
          member={member}
          distributors={distributors}
          initialPhotoUrl={photoUrl}
        />
      </div>
    </PageContainer>
  );
}
