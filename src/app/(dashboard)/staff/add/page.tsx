import Link from "next/link";

import { AddStaffForm } from "@/components/distributors/add-staff-form";
import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { getDistributors, type DistributorRow } from "@/lib/queries/distributors";
import { QueryTimeoutError } from "@/lib/supabase/fetch-with-timeout";

export default async function AddStaffPage() {
  let distributors: DistributorRow[] = [];
  let fetchError: string | null = null;

  try {
    distributors = await getDistributors();
  } catch (err) {
    fetchError =
      err instanceof QueryTimeoutError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load distributors.";
  }

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Add staff"
        description="Order booker or salesman — contact fields and photo are all optional."
        backHref="/distributors"
        backLabel="Team"
      />

      {fetchError && (
        <p className="mb-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {fetchError}
        </p>
      )}

      <div className="surface-elevated p-5 sm:p-6">
        <AddStaffForm distributors={distributors} />
      </div>

      {distributors.length === 0 && !fetchError && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          No distributors yet.{" "}
          <Link href="/distributors/add" className="font-medium text-primary hover:underline">
            Add one first
          </Link>
        </p>
      )}
    </PageContainer>
  );
}
