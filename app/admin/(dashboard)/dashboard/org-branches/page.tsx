import { Suspense } from "react";
import type { Metadata } from "next";
import mongoose from "mongoose";
import { Loader2 } from "lucide-react";
import { connectToDatabase } from "@/lib/db/mongoose";
import { checkPageOrgAdminSession } from "@/lib/auth/guards";
import { Branch } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";
import OrgBranchesClient from "@/components/org/OrgBranchesClient";

export const metadata: Metadata = {
  title: "Branches | Smart Pharma Network",
  description: "View and manage your organization's pharmacy branches.",
};

async function OrgBranchesContent() {
  const access = await checkPageOrgAdminSession();
  if (!access.allowed) return null;

  const { user } = access.session;
  const orgId = user.organizationId;
  if (!mongoose.Types.ObjectId.isValid(orgId)) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
        Invalid organization assignment.
      </div>
    );
  }

  await connectToDatabase();
  const orgObjectId = new mongoose.Types.ObjectId(orgId);

  const [branches, subscription] = await Promise.all([
    Branch.find({ organizationId: orgObjectId })
      .sort({ isMainBranch: -1, createdAt: 1 })
      .lean(),
    Subscription.findOne({ organizationId: orgObjectId }).lean(),
  ]);

  const maxBranches = subscription?.maxBranches ?? branches.length;
  const planName = subscription?.plan ?? "CURRENT";

  return (
    <OrgBranchesClient
      initialBranches={branches.map((b) => ({
        id: String(b._id),
        name: b.name,
        code: b.code,
        phone: b.phone,
        email: b.email ?? null,
        drugLicenseNumber: b.drugLicenseNumber ?? null,
        address: {
          line1: b.address.line1,
          city: b.address.city,
          state: b.address.state,
          pincode: b.address.pincode,
          country: b.address.country,
        },
        isMainBranch: b.isMainBranch,
        status: b.status,
      }))}
      maxBranches={maxBranches}
      planName={planName}
      canCreate={user.role === "ORGANIZATION_ADMIN"}
    />
  );
}

export default function OrgBranchesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-12 text-sm text-slate-500 shadow-sm">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
          Loading branches...
        </div>
      }
    >
      <OrgBranchesContent />
    </Suspense>
  );
}
