import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { checkPageOrgAdminSession } from "@/lib/auth/guards";
import OrgDashboardClient from "@/components/org/OrgDashboardClient";

export const metadata: Metadata = {
  title: "Organisation Dashboard | Smart Pharma Network",
  description: "Tenant-isolated pharmacy organisation and branch dashboard.",
};

async function OrgAdminDashboardLoader() {
  const access = await checkPageOrgAdminSession();
  if (!access.allowed) return null;
  return <OrgDashboardClient embedded />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-12 text-sm text-[#526582]">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1565D8]" />
          Loading organisation dashboard...
        </div>
      }
    >
      <OrgAdminDashboardLoader />
    </Suspense>
  );
}
