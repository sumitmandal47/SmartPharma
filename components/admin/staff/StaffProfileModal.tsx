"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  GitBranch,
  Loader2,
  Mail,
  Phone,
  Shield,
  User,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { getStaffPermissionLabel } from "@/lib/staff/permissions";

interface StaffDetailResponse {
  staff: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    emailVerified: boolean;
    role: string;
    status: string;
    branch: {
      id: string;
      name: string;
      code: string;
      phone: string;
      city: string;
      state: string;
      status: string;
    } | null;
    permissions: string[];
    blockReason: string | null;
    blockedByEmail: string | null;
    blockedAt: string | null;
    invitedByEmail: string | null;
    invitedAt: string;
    joinedAt: string | null;
  };
  invitations: Array<{
    id: string;
    purpose: string;
    status: string;
    expiresAt: string;
    acceptedAt: string | null;
    createdAt: string;
  }>;
  logs: Array<{
    id: string;
    action: string;
    actorEmail: string;
    actorRole: string;
    outcome: string;
    createdAt: string;
  }>;
}

export default function StaffProfileModal({
  staffId,
  onClose,
}: {
  staffId: string | null;
  onClose: () => void;
}) {
  if (!staffId) return null;
  return (
    <StaffProfileModalContent
      key={staffId}
      staffId={staffId}
      onClose={onClose}
    />
  );
}

function StaffProfileModalContent({
  staffId,
  onClose,
}: {
  staffId: string;
  onClose: () => void;
}) {
  const [data, setData] = useState<StaffDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/staff/${encodeURIComponent(staffId)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load profile.");
        return json as StaffDetailResponse;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load profile."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [staffId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B224B]/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-[660px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1D6BFF]">
              <User size={20} />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#0B224B]">
                Staff Profile
              </h2>
              <p className="text-xs text-slate-500">
                Membership details, permissions, and recent activity.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
              Loading staff profile...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : (
            data && (
              <div className="space-y-5">
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#F4F7FC]/70 p-4 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#0B224B]">
                      {data.staff.fullName}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Mail size={13} />
                        {data.staff.email}
                      </span>
                      {data.staff.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone size={13} />
                          {data.staff.phone}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge value={data.staff.role} />
                    <StatusBadge value={data.staff.status} />
                  </div>
                </div>

                {data.staff.status === "BLOCKED" && data.staff.blockReason && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                    <p className="font-bold">Blocked Reason</p>
                    <p className="mt-0.5">{data.staff.blockReason}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                      <GitBranch size={13} className="text-[#1D6BFF]" />
                      Assigned Branch
                    </p>
                    {data.staff.branch ? (
                      <div className="mt-2">
                        <p className="text-sm font-bold text-[#0B224B]">
                          {data.staff.branch.name}
                        </p>
                        <p className="font-mono text-xs text-[#1D6BFF]">
                          {data.staff.branch.code}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {data.staff.branch.city}, {data.staff.branch.state}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">Not assigned</p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 p-4 text-xs">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Onboarding Timeline
                    </p>
                    <dl className="mt-2 space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Invited</dt>
                        <dd className="font-semibold text-[#0B224B]">
                          {new Date(data.staff.invitedAt).toLocaleDateString(
                            "en-IN"
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Joined</dt>
                        <dd className="font-semibold text-[#0B224B]">
                          {data.staff.joinedAt
                            ? new Date(data.staff.joinedAt).toLocaleDateString(
                                "en-IN"
                              )
                            : "Pending setup"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Email Verified</dt>
                        <dd className="font-semibold text-[#0B224B]">
                          {data.staff.emailVerified ? "Yes" : "No"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <Shield size={13} className="text-[#1D6BFF]" />
                    Granted Permissions ({data.staff.permissions.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {data.staff.permissions.map((perm) => (
                      <span
                        key={perm}
                        className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-[#1D6BFF] ring-1 ring-inset ring-blue-200"
                      >
                        {getStaffPermissionLabel(perm)}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <Activity size={13} className="text-[#1D6BFF]" />
                    Recent Activity ({data.logs.length})
                  </p>
                  {data.logs.length === 0 ? (
                    <p className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                      No activity recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
                      {data.logs.slice(0, 12).map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#0B224B]">
                              {log.action.replaceAll("_", " ")}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {log.actorEmail} ·{" "}
                              {new Date(log.createdAt).toLocaleString("en-IN")}
                            </p>
                          </div>
                          <StatusBadge value={log.outcome} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          )}
        </div>

        <div className="flex justify-end border-t border-slate-100 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0B224B] hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
