import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { checkPageOrgAdminSession } from "@/lib/auth/guards";
import StaffManagementClient from "@/components/admin/staff/StaffManagementClient";
export const instant = false;
export const metadata: Metadata = {
  title: "Staff Management | Smart Pharma Network",
  description:
    "Invite, manage roles, assign branches, and control permissions for organisation staff.",
};

async function StaffManagementLoader() {
  const access = await checkPageOrgAdminSession();
  if (!access.allowed) return null;
  return <StaffManagementClient />;
}

export default function AdminStaffPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-12 text-sm text-slate-500">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
          Loading staff management...
        </div>
      }
    >
      <StaffManagementLoader />
    </Suspense>
  );
}
