import { Suspense } from "react";
import type { Metadata } from "next";
import { checkPageSuperAdminSession } from "@/lib/auth/guards";
import OverviewClient from "@/components/admin/OverviewClient";

export const metadata: Metadata = {
  title: "Super Admin Dashboard | Smart Pharma Network",
  description: "Platform owner control plane for Smart Pharma Network.",
};

async function SuperAdminOverviewLoader() {
  const access = await checkPageSuperAdminSession();
  if (!access.allowed) return null;
  return (
    <OverviewClient
      userName={access.session.user.name}
      role={access.session.user.role}
      permissions={access.session.user.permissions}
    />
  );
}

export default function SuperAdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-[#526582]">
          Loading Super Admin dashboard...
        </div>
      }
    >
      <SuperAdminOverviewLoader />
    </Suspense>
  );
}
