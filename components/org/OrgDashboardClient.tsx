"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CreditCard,
  GitBranch,
  Loader2,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { StatusBadge } from "@/components/admin/StatusBadge";

interface OrgContext {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  organization: {
    id: string;
    companyName: string;
    businessEmail: string;
    phone: string;
    gstNumber: string | null;
    address: {
      line1: string;
      city: string;
      state: string;
      pincode: string;
      country: string;
    };
    status: string;
  };
  branches: Array<{
    id: string;
    name: string;
    code: string;
    phone: string;
    city: string;
    state: string;
    isMainBranch: boolean;
    status: string;
  }>;
  subscription: {
    plan: string;
    status: string;
    billingCycle: string;
    maxBranches: number;
    maxUsers: number;
    currentPeriodEnd: string;
  } | null;
}

export default function OrgDashboardClient({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const router = useRouter();
  const [data, setData] = useState<OrgContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/org/context", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok)
          throw new Error(json.error || "Failed to load organization context.");
        return json as OrgContext;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load workspace."
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const body = (
    <div className="space-y-6">
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-12 text-sm text-slate-500">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
          Loading your organization workspace...
        </div>
      ) : error ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      ) : (
        data && (
          <>
            <div className="rounded-3xl bg-gradient-to-br from-[#0B3A82] to-[#0B52B5] p-7 text-white shadow-md">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-100">
                    <ShieldCheck size={13} />
                    {data.user.role.replaceAll("_", " ")}
                  </span>
                  <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Welcome, {data.user.name}
                  </h1>
                  <p className="mt-1 text-sm text-sky-100/85">
                    {data.organization.companyName} ·{" "}
                    {data.organization.address.city},{" "}
                    {data.organization.address.state}
                  </p>
                </div>
                <StatusBadge value={data.organization.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <section
                id="org-profile"
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[#1D6BFF]">
                    <Building2 size={18} />
                    <h2 className="text-base font-extrabold text-[#0B224B]">
                      Organization Profile
                    </h2>
                  </div>
                  <Link
                    href="/admin/dashboard/org-profile"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1D6BFF] transition-colors hover:text-[#0B3A82]"
                  >
                    Manage
                    <ArrowRight size={13} />
                  </Link>
                </div>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Company</dt>
                    <dd className="font-bold text-[#0B224B]">
                      {data.organization.companyName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Business Email</dt>
                    <dd className="font-semibold text-[#0B224B]">
                      {data.organization.businessEmail}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="font-semibold text-[#0B224B]">
                      {data.organization.phone}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">GST Number</dt>
                    <dd className="font-mono font-semibold text-[#0B224B]">
                      {data.organization.gstNumber ?? "Not provided"}
                    </dd>
                  </div>
                </dl>
              </section>

              <section
                id="org-subscription"
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[#1D6BFF]">
                    <CreditCard size={18} />
                    <h2 className="text-base font-extrabold text-[#0B224B]">
                      Subscription Status
                    </h2>
                  </div>
                  {/* <Link
                    href="/admin/dashboard/org-subscription"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1D6BFF] transition-colors hover:text-[#0B3A82]"
                  >
                    View Plan
                    <ArrowRight size={13} />
                  </Link> */}
                </div>
                {data.subscription ? (
                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Plan</dt>
                      <dd className="font-extrabold text-[#1D6BFF]">
                        {data.subscription.plan}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Status</dt>
                      <dd>
                        <StatusBadge value={data.subscription.status} />
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Allowed Branches</dt>
                      <dd className="font-semibold text-[#0B224B]">
                        {data.branches.length} / {data.subscription.maxBranches}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Renewal / Trial End</dt>
                      <dd className="font-semibold text-[#0B224B]">
                        {new Date(
                          data.subscription.currentPeriodEnd
                        ).toLocaleDateString("en-IN")}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="mt-4 text-sm text-slate-500">
                    No subscription record assigned yet.
                  </p>
                )}
              </section>
            </div>

            <section
              id="org-branches"
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[#1D6BFF]">
                  <GitBranch size={18} />
                  <h2 className="text-base font-extrabold text-[#0B224B]">
                    Assigned Branches ({data.branches.length})
                  </h2>
                </div>
                <Link
                  href="/admin/dashboard/org-branches"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1D6BFF] transition-colors hover:text-[#0B3A82]"
                >
                  View All
                  <ArrowRight size={13} />
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="rounded-xl border border-slate-200/80 bg-[#F4F7FC]/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0B224B]">
                        {branch.name}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#1D6BFF] ring-1 ring-slate-200/80">
                        {branch.code}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {branch.city}, {branch.state}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <StatusBadge value={branch.status} />
                      {branch.isMainBranch && (
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1D6BFF] ring-1 ring-inset ring-blue-200">
                          MAIN BRANCH
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )
      )}
    </div>
  );

  if (embedded) {
    return body;
  }

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#0A2453]">
      <header className="border-b border-[#DCE8F8] bg-white">
        <div className="mx-auto flex h-[72px] max-w-[1160px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1565D8] text-white">
              <Building2 size={18} />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold text-[#0A2453]">
                {data?.organization.companyName ?? "Smart Pharma Workspace"}
              </p>
              <p className="text-[11px] font-medium text-[#6E84A3]">
                Tenant-Isolated Organization Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8F8] bg-[#F8FBFF] px-4 py-2 text-xs font-bold text-[#0A2453] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60 cursor-pointer"
          >
            {signingOut ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <LogOut size={13} />
            )}
            Sign Out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6">{body}</main>
    </div>
  );
}
