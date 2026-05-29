import { notFound } from "next/navigation";

import { EditSubAreaForm } from "@/components/areas/edit-sub-area-form";
import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { getAreas, getSubAreaById } from "@/lib/queries/areas";

type EditSubAreaPageProps = {
  params: { id: string };
};

export default async function EditSubAreaPage({ params }: EditSubAreaPageProps) {
  const [subArea, areas] = await Promise.all([
    getSubAreaById(params.id),
    getAreas(),
  ]);

  if (!subArea) notFound();

  const parent = areas.find((a) => a.id === subArea.area_id);

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Edit sub-zone"
        description={parent ? `${subArea.name} · ${parent.name}` : subArea.name}
        backHref={subArea.area_id ? `/areas/${subArea.area_id}` : "/areas"}
        backLabel="Area"
      />
      <div className="surface-elevated p-5 sm:p-8">
        <EditSubAreaForm subArea={subArea} areas={areas} />
      </div>
    </PageContainer>
  );
}
