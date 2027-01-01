"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  GitBranch,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";

interface StaffContext {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  organization: {
    id: string;
    companyName: string;
    address: {
      city: string;
      state: string;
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
}

export default function StaffDashboardClient() {
  const [data, setData] = useState<StaffContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/org/context", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Failed to load staff workspace.");
        }
        return json as StaffContext;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load staff workspace."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-[#DCE8F8] bg-white p-12 text-sm text-[#526582]">
        <Loader2 size={18} className="mr-2 animate-spin text-[#0EA5E9]" />
        Loading your staff workspace...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
        <AlertCircle size={18} />
        {error}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#0F3372] to-[#0EA5E9] p-7 text-white shadow-md">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-100">
              <ShieldCheck size={13} />
              Staff Workspace
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome, {data.user.name}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-sky-100/90">
              <Building2 size={14} />
              {data.organization.companyName} · {data.organization.address.city},{" "}
              {data.organization.address.state}
            </p>
          </div>
          <StatusBadge value={data.organization.status} />
        </div>
      </div>

      <section
        id="staff-branches"
        className="rounded-2xl border border-[#DCE8F8] bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-2 text-[#0EA5E9]">
          <GitBranch size={18} />
          <h2 className="text-base font-extrabold text-[#0A2453]">
            Your Assigned Branches ({data.branches.length})
          </h2>
        </div>

        {data.branches.length === 0 ? (
          <p className="mt-4 text-sm text-[#6E84A3]">
            No branches are currently assigned to your account. Please contact
            your Organisation Admin.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.branches.map((branch) => (
              <div
                key={branch.id}
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0A2453]">{branch.name}</span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#0284C7] ring-1 ring-[#DCE8F8]">
                    {branch.code}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#526582]">
                  {branch.city}, {branch.state}
                </p>
                <p className="mt-0.5 text-xs text-[#6E84A3]">{branch.phone}</p>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge value={branch.status} />
                  {branch.isMainBranch && (
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#0284C7]">
                      Main Branch
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
