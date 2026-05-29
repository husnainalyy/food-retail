import { notFound } from "next/navigation";

import { EditAreaForm } from "@/components/areas/edit-area-form";
import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { getAreaById } from "@/lib/queries/areas";

type EditAreaPageProps = {
  params: { id: string };
};

export default async function EditAreaPage({ params }: EditAreaPageProps) {
  const area = await getAreaById(params.id);
  if (!area) notFound();

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Edit area"
        description={area.name}
        backHref={`/areas/${params.id}`}
        backLabel="Area"
      />
      <div className="surface-elevated p-5 sm:p-8">
        <EditAreaForm area={area} />
      </div>
    </PageContainer>
  );
}
