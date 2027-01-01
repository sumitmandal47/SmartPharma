"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CreditCard,
  GitBranch,
  Loader2,
  MailCheck,
  ScrollText,
  ShieldAlert,
  Users,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";

interface OverviewData {
  stats: {
    totalOrganizations: number | null;
    activeOrganizations: number | null;
    suspendedOrganizations: number | null;
    totalBranches: number | null;
    activeSubscriptions: number | null;
    trialSubscriptions: number | null;
    platformAdmins: number | null;
    pendingInvitations: number | null;
  };
  recentAuditLogs: Array<{
    id: string;
    action: string;
    actorEmail: string;
    actorRole: string;
    targetType: string;
    outcome: string;
    createdAt: string;
  }>;
}

export default function OverviewClient({
  userName,
  role,
  permissions,
}: {
  userName: string;
  role: string;
  permissions: string[];
}) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load platform analytics.");
        return res.json() as Promise<OverviewData>;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Failed to load data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isSuperAdmin = role === "SUPER_ADMIN";
  const canOrgs = isSuperAdmin || permissions.includes("organizations:read");
  const canSubs = isSuperAdmin || permissions.includes("subscriptions:read");
  const canAudit = isSuperAdmin || permissions.includes("audit:read");

  const cards = [
    {
      label: "Organizations",
      value: data?.stats.totalOrganizations,
      sub:
        data?.stats.activeOrganizations != null
          ? `${data.stats.activeOrganizations} active`
          : null,
      icon: Building2,
      show: canOrgs,
      accent: "bg-blue-50 text-[#1565D8]",
    },
    {
      label: "Total Branches",
      value: data?.stats.totalBranches,
      sub:
        data?.stats.suspendedOrganizations != null
          ? `${data.stats.suspendedOrganizations} suspended orgs`
          : null,
      icon: GitBranch,
      show: canOrgs,
      accent: "bg-cyan-50 text-cyan-700",
    },
    {
      label: "Active Subscriptions",
      value: data?.stats.activeSubscriptions,
      sub:
        data?.stats.trialSubscriptions != null
          ? `${data.stats.trialSubscriptions} on trial`
          : null,
      icon: CreditCard,
      show: canSubs,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Platform Admins",
      value: data?.stats.platformAdmins,
      sub: "Managed by Super Admin",
      icon: Users,
      show: isSuperAdmin,
      accent: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Pending Invitations",
      value: data?.stats.pendingInvitations,
      sub: "Active 24h setup links",
      icon: MailCheck,
      show: isSuperAdmin || canOrgs,
      accent: "bg-amber-50 text-amber-700",
    },
  ].filter((c) => c.show);

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2453] sm:text-3xl">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-sm text-[#526582]">
            Platform overview, tenant onboarding status, and security activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {isSuperAdmin && (
            <Link
              href="/super-admin/dashboard/admins"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8F8] bg-white px-4 py-2 text-xs font-bold text-[#0A2453] transition hover:border-[#1565D8] hover:text-[#1565D8]"
            >
              Manage Admins
              <ArrowRight size={14} />
            </Link>
          )}
          {(isSuperAdmin || permissions.includes("organizations:create")) && (
            <Link
              href="/super-admin/dashboard/organizations"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1565D8] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#0E56C9]"
            >
              Onboard Organization
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#DCE8F8] bg-white p-12 text-sm font-semibold text-[#526582]">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1565D8]" />
          Loading platform metrics...
        </div>
      ) : error ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
          <ShieldAlert size={18} />
          {error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-[#DCE8F8] bg-white p-5 shadow-[0_6px_20px_-14px_rgba(10,36,83,0.18)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6E84A3]">
                      {card.label}
                    </span>
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                    >
                      <Icon size={18} />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#0A2453]">
                    {card.value ?? 0}
                  </p>
                  {card.sub && (
                    <p className="mt-1 text-xs font-medium text-[#526582]">
                      {card.sub}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {canAudit && (
            <section className="rounded-2xl border border-[#DCE8F8] bg-white shadow-[0_6px_20px_-14px_rgba(10,36,83,0.18)]">
              <div className="flex items-center justify-between border-b border-[#E6EFFA] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <ScrollText size={18} className="text-[#1565D8]" />
                  <h2 className="text-base font-extrabold text-[#0A2453]">
                    Recent Audit Events
                  </h2>
                </div>
                <Link
                  href="/super-admin/dashboard/audit-logs"
                  className="text-xs font-bold text-[#1565D8] hover:underline"
                >
                  View all
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E6EFFA] bg-[#F8FBFF] text-xs font-bold uppercase tracking-wider text-[#6E84A3]">
                    <tr>
                      <th className="px-5 py-3">Action</th>
                      <th className="px-5 py-3">Actor</th>
                      <th className="px-5 py-3">Target</th>
                      <th className="px-5 py-3">Outcome</th>
                      <th className="px-5 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF5FF]">
                    {data?.recentAuditLogs.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-8 text-center text-sm text-[#6E84A3]"
                        >
                          No audit events recorded yet.
                        </td>
                      </tr>
                    ) : (
                      data?.recentAuditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-[#F8FBFF]/70">
                          <td className="px-5 py-3 font-bold text-[#0A2453]">
                            {log.action.replaceAll("_", " ")}
                          </td>
                          <td className="px-5 py-3 text-xs text-[#334155]">
                            <div>{log.actorEmail}</div>
                            <div className="text-[11px] text-[#6E84A3]">
                              {log.actorRole}
                            </div>
                          </td>
                          <td className="px-5 py-3 text-xs font-semibold text-[#526582]">
                            {log.targetType}
                          </td>
                          <td className="px-5 py-3">
                            <StatusBadge value={log.outcome} />
                          </td>
                          <td className="whitespace-nowrap px-5 py-3 text-xs text-[#6E84A3]">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
