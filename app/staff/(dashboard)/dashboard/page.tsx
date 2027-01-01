import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { checkPageStaffSession } from "@/lib/auth/guards";
import StaffDashboardClient from "@/components/staff/StaffDashboardClient";

export const metadata: Metadata = {
  title: "Staff Dashboard | Smart Pharma Network",
  description: "Branch-scoped workspace for pharmacy staff members.",
};

async function StaffDashboardLoader() {
  const access = await checkPageStaffSession();
  if (!access.allowed) return null;
  return <StaffDashboardClient />;
}

export default function StaffDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-12 text-sm text-[#526582]">
          <Loader2 size={18} className="mr-2 animate-spin text-[#0EA5E9]" />
          Loading staff dashboard...
        </div>
      }
    >
      <StaffDashboardLoader />
    </Suspense>
  );
}
