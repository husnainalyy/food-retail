import { redirect } from "next/navigation";

import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthUser();

  if (user) {
    redirect("/");
  }

  return <>{children}</>;
}
