import { AddAreaForm } from "@/components/areas/add-area-form";
import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";

export default function AddAreaPage() {
  return (
    <PageContainer size="narrow">
      <PageHeader
        title="New territory"
        description="Define a geographic area for organizing shops and sub-zones."
        backHref="/areas"
        backLabel="Areas"
      />
      <div className="surface-elevated p-5 sm:p-8">
        <AddAreaForm />
      </div>
    </PageContainer>
  );
}
