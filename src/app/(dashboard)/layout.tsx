import { redirect } from "next/navigation";

import { Navbar } from "@/components/layout/navbar";
import { getAuthUser, getUserDisplayName } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthUser();

  if (!user) {
    redirect("/login");
  }

  const displayName = getUserDisplayName(user);

  return (
    <div className="mesh-background min-h-screen">
      <Navbar displayName={displayName} email={user.email ?? ""} />
      <main className="min-h-[calc(100vh-4.25rem)]">{children}</main>
    </div>
  );
}
