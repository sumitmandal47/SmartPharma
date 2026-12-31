import { Suspense } from "react";
import { requirePagePlatformSession } from "@/lib/auth/guards";
import OverviewClient from "@/components/admin/OverviewClient";

async function DashboardOverviewLoader() {
  const session = await requirePagePlatformSession();
  return (
    <OverviewClient
      userName={session.user.name}
      role={session.user.role}
      permissions={session.user.permissions}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#526582]">Loading dashboard...</div>}>
      <DashboardOverviewLoader />
    </Suspense>
  );
}
