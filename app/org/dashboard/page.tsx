import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { requirePageTenantSession } from "@/lib/auth/guards";
import OrgDashboardClient from "@/components/org/OrgDashboardClient";

export const metadata: Metadata = {
  title: "Organization Workspace | Smart Pharma Network",
  description: "Tenant-isolated pharmacy workspace.",
};

async function OrgDashboardGate() {
  await requirePageTenantSession();
  return <OrgDashboardClient />;
}

export default function OrgDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-sm font-semibold text-[#526582]">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1565D8]" />
          Loading organization workspace...
        </div>
      }
    >
      <OrgDashboardGate />
    </Suspense>
  );
}
