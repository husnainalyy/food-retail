import { TeamPageClient } from "@/components/distributors/team-page-client";
import { PageContainer } from "@/components/common/page-container";
import { getSignedTeamPhotoUrls } from "@/lib/actions/team-photos";
import { getDistributors } from "@/lib/queries/distributors";
import { getStaff } from "@/lib/queries/staff";
import { QueryTimeoutError } from "@/lib/supabase/fetch-with-timeout";

export default async function DistributorsPage() {
  let fetchError: string | null = null;
  let distributors: Awaited<ReturnType<typeof getDistributors>> = [];
  let staff: Awaited<ReturnType<typeof getStaff>> = [];

  try {
    [distributors, staff] = await Promise.all([getDistributors(), getStaff()]);
  } catch (err) {
    fetchError =
      err instanceof QueryTimeoutError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load data.";
  }

  const photoPaths = [
    ...distributors.map((d) => d.photo_path),
    ...staff.map((s) => s.photo_path),
  ];
  const photoUrls = await getSignedTeamPhotoUrls(photoPaths);

  return (
    <PageContainer>
      {fetchError && (
        <p className="mb-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {fetchError}
        </p>
      )}

      <TeamPageClient
        distributors={distributors}
        staff={staff}
        photoUrls={photoUrls}
      />
    </PageContainer>
  );
}
