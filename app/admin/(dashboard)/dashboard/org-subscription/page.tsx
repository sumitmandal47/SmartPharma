import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import mongoose from "mongoose";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  GitBranch,
  Loader2,
  Sparkles,
} from "lucide-react";
import { connectToDatabase } from "@/lib/db/mongoose";
import { checkPageOrgAdminSession } from "@/lib/auth/guards";
import { Branch } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const metadata: Metadata = {
  title: "Subscription | Smart Pharma Network",
  description: "View your organization subscription plan and branch usage.",
};

function getBillingStatusLabel(status: string): string {
  switch (status) {
    case "PAST_DUE":
      return "Payment due";
    case "SUSPENDED":
      return "Suspended";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "No dues";
  }
}

async function OrgSubscriptionContent() {
  const access = await checkPageOrgAdminSession();
  if (!access.allowed) return null;

  const orgId = access.session.user.organizationId;
  if (!mongoose.Types.ObjectId.isValid(orgId)) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
        Invalid organization assignment.
      </div>
    );
  }

  await connectToDatabase();
  const orgObjectId = new mongoose.Types.ObjectId(orgId);

  const [subscription, branchCount] = await Promise.all([
    Subscription.findOne({ organizationId: orgObjectId }).lean(),
    Branch.countDocuments({ organizationId: orgObjectId }),
  ]);

  const maxBranches = subscription?.maxBranches ?? 0;
  const usagePercent =
    maxBranches > 0 ? Math.min(100, Math.round((branchCount / maxBranches) * 100)) : 0;
  const renewalDate = subscription
    ? new Date(
        subscription.trialEndsAt ?? subscription.currentPeriodEnd
      ).toLocaleDateString("en-IN")
    : "—";
  const billingStatus = subscription
    ? getBillingStatusLabel(subscription.status)
    : "Not assigned";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D6BFF] transition-colors hover:text-[#0B3A82]"
          >
            <ArrowLeft size={14} />
            Back to Dashboard
          </Link>
          <h1 className="mt-2 flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-[#0B224B]">
            <CreditCard size={24} className="text-[#1D6BFF]" />
            Subscription
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review your current plan, branch quota, and renewal schedule.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D6BFF] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0B52B5] cursor-pointer"
        >
          <Sparkles size={15} />
          Upgrade Plan
        </button>
      </div>

      {!subscription ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          No subscription record is assigned to your organization yet.
        </div>
      ) : (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Current Plan
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0B224B]">
                  {subscription.plan} Plan
                </h2>
                <StatusBadge value={subscription.status} />
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Billing cycle: {subscription.billingCycle}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
              <CheckCircle2 size={16} />
              {billingStatus}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-[#F4F7FC]/70 p-4 md:col-span-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="inline-flex items-center gap-2 font-bold text-[#0B224B]">
                  <GitBranch size={16} className="text-[#1D6BFF]" />
                  Branch Usage
                </span>
                <span className="font-extrabold text-[#1D6BFF]">
                  {branchCount} / {maxBranches} used
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className="h-full rounded-full bg-[#1D6BFF] transition-all"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {Math.max(0, maxBranches - branchCount)} branch slot
                {Math.max(0, maxBranches - branchCount) === 1 ? "" : "s"}{" "}
                remaining under your {subscription.plan} plan.
              </p>
            </div>

            <div className="space-y-4 rounded-xl border border-slate-200/80 bg-[#F4F7FC]/70 p-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <CalendarDays size={13} className="text-[#1D6BFF]" />
                  Trial End / Renewal Date
                </p>
                <p className="mt-1 text-base font-extrabold text-[#0B224B]">
                  {renewalDate}
                </p>
              </div>
              <div className="border-t border-slate-200/80 pt-3">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Billing Status
                </p>
                <p className="mt-1 text-sm font-bold text-[#0B224B]">
                  {billingStatus}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function OrgSubscriptionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-12 text-sm text-slate-500 shadow-sm">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
          Loading subscription details...
        </div>
      }
    >
      <OrgSubscriptionContent />
    </Suspense>
  );
}
