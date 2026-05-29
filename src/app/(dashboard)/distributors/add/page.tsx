import { AddDistributorForm } from "@/components/distributors/add-distributor-form";
import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";

export default function AddDistributorPage() {
  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Add distributor"
        description="All fields optional except name — add contact details and a photo anytime."
        backHref="/distributors"
        backLabel="Team"
      />
      <div className="surface-elevated p-5 sm:p-6">
        <AddDistributorForm />
      </div>
    </PageContainer>
  );
}
