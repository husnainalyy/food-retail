import {
  MapPin,
  MapPinned,
  Store,
  UserPlus,
  Users,
} from "lucide-react";

import {
  DashboardHero,
  DashboardNavRow,
  DashboardQuickChip,
} from "@/components/dashboard";
import { PageContainer } from "@/components/common/page-container";
import { getAuthUser, getUserDisplayName } from "@/lib/auth";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const browseItems = [
  {
    href: "/shops",
    title: "Shops",
    subtitle: "Browse, filter & export PDF",
    icon: Store,
    iconClassName: "bg-emerald-500/12 text-emerald-700",
  },
  {
    href: "/areas",
    title: "Areas",
    subtitle: "Territories & sub-areas",
    icon: MapPin,
    iconClassName: "bg-sky-500/12 text-sky-700",
  },
  {
    href: "/distributors",
    title: "Team",
    subtitle: "Distributors & field staff",
    icon: Users,
    iconClassName: "bg-violet-500/12 text-violet-700",
  },
] as const;

const quickAddItems = [
  { href: "/shops/add", label: "Shop", icon: Store },
  { href: "/areas/add", label: "Area", icon: MapPinned },
  { href: "/areas/sub-areas/add", label: "Sub area", icon: MapPin },
  { href: "/distributors/add", label: "Distributor", icon: Users },
  { href: "/staff/add", label: "Staff", icon: UserPlus },
] as const;

export default async function DashboardPage() {
  const user = await getAuthUser();
  const name = user ? getUserDisplayName(user) : null;
  const greeting = name ? `${getGreeting()}, ${name}` : getGreeting();

  return (
    <PageContainer size="wide" className="space-y-6 pt-4 sm:pt-6">
      <DashboardHero greeting={greeting} signedInAs={name ?? undefined} />

      <section className="space-y-2.5">
        <h2 className="px-1 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          Explore
        </h2>
        <div className="space-y-2">
          {browseItems.map((item) => (
            <DashboardNavRow key={item.href} {...item} />
          ))}
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="px-1 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          Quick add
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {quickAddItems.map((item) => (
            <DashboardQuickChip key={item.href} {...item} />
          ))}
        </div>
      </section>
    </PageContainer>
  );
}
