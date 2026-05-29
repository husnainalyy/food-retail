import { notFound } from "next/navigation";

import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { EditDistributorForm } from "@/components/distributors/edit-distributor-form";
import { getSignedTeamPhotoUrl } from "@/lib/actions/team-photos";
import { getDistributorById } from "@/lib/queries/distributors";

type EditDistributorPageProps = {
  params: { id: string };
};

export default async function EditDistributorPage({ params }: EditDistributorPageProps) {
  const distributor = await getDistributorById(params.id);
  if (!distributor) notFound();

  const photoUrl = await getSignedTeamPhotoUrl(distributor.photo_path);

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Edit distributor"
        backHref={`/distributors/${params.id}`}
        backLabel="Profile"
      />
      <div className="surface-elevated p-5 sm:p-6">
        <EditDistributorForm distributor={distributor} initialPhotoUrl={photoUrl} />
      </div>
    </PageContainer>
  );
}
