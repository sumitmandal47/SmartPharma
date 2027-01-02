"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  Ban,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  KeyRound,
  Loader2,
  Mail,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ToastViewport, useToasts } from "@/components/ui/ToastProvider";
import { STAFF_ROLE_LABELS, STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";
import type { StaffPermissionMeta } from "@/lib/staff/permissions";
import type { StaffUsageSummary } from "@/lib/staff/pricing";
import AddEditStaffModal, {
  type BranchOption,
  type EditableStaffMember,
} from "./AddEditStaffModal";
import StaffProfileModal from "./StaffProfileModal";

interface StaffRow {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  status: "INVITED" | "ACTIVE" | "INACTIVE" | "BLOCKED";
  branchId: string;
  branch: BranchOption | null;
  permissions: string[];
  blockReason: string | null;
  invitedAt: string;
  joinedAt: string | null;
  createdAt: string;
}

interface OrgAuditLog {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  outcome: string;
  createdAt: string;
  metadata: Record<string, unknown> | null;
}

export default function StaffManagementClient() {
  const toasts = useToasts();
  const [activeTab, setActiveTab] = useState<"directory" | "activity">(
    "directory"
  );

  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [usage, setUsage] = useState<StaffUsageSummary | null>(null);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [permissionCatalog, setPermissionCatalog] = useState<
    StaffPermissionMeta[]
  >([]);
  const [defaultRolePermissions, setDefaultRolePermissions] = useState<
    Record<StaffRole, string[]>
  >({
    BRANCH_MANAGER: [],
    PHARMACIST: [],
    SALES_STAFF: [],
    STAFF: [],
  });

  const [logs, setLogs] = useState<OrgAuditLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<EditableStaffMember | null>(
    null
  );
  const [viewingStaffId, setViewingStaffId] = useState<string | null>(null);

  const [devLinkModal, setDevLinkModal] = useState<{
    email: string;
    url: string;
    title: string;
  } | null>(null);
  const [blockTarget, setBlockTarget] = useState<StaffRow | null>(null);
  const [blockReason, setBlockReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<StaffRow | null>(null);
  const [actionMenu, setActionMenu] = useState<{
    row: StaffRow;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!actionMenu) return;
    const close = () => setActionMenu(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [actionMenu]);

  const toggleActionMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    row: StaffRow
  ) => {
    e.stopPropagation();
    if (actionMenu?.row.id === row.id) {
      setActionMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 212;
    const estimatedHeight = 250;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const left = Math.min(
      Math.max(12, rect.right - menuWidth),
      window.innerWidth - menuWidth - 12
    );
    const top = openUp ? rect.top - 6 : rect.bottom + 6;
    setActionMenu({ row, top, left, openUp });
  };

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (roleFilter) params.set("role", roleFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (branchFilter) params.set("branchId", branchFilter);

      const res = await fetch(`/api/admin/staff?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load staff list.");
      setStaff(json.staff ?? []);
      setUsage(json.usage ?? null);
      setBranches(json.branches ?? []);
      setPermissionCatalog(json.permissionCatalog ?? []);
      setDefaultRolePermissions(
        json.defaultRolePermissions ?? {
          BRANCH_MANAGER: [],
          PHARMACIST: [],
          SALES_STAFF: [],
          STAFF: [],
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load staff.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, branchFilter]);

  const fetchLogs = useCallback(async () => {
    setLogsLoading(true);
    try {
      const res = await fetch("/api/admin/staff/logs?limit=100", {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load logs.");
      setLogs(json.logs ?? []);
    } catch (err) {
      toasts.error(
        "Failed to load activity logs",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setLogsLoading(false);
    }
  }, [toasts]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (roleFilter) params.set("role", roleFilter);
    if (statusFilter) params.set("status", statusFilter);
    if (branchFilter) params.set("branchId", branchFilter);

    fetch(`/api/admin/staff?${params.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load staff list.");
        return json;
      })
      .then((json) => {
        if (!active) return;
        setStaff(json.staff ?? []);
        setUsage(json.usage ?? null);
        setBranches(json.branches ?? []);
        setPermissionCatalog(json.permissionCatalog ?? []);
        setDefaultRolePermissions(
          json.defaultRolePermissions ?? {
            BRANCH_MANAGER: [],
            PHARMACIST: [],
            SALES_STAFF: [],
            STAFF: [],
          }
        );
        setError(null);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load staff.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, roleFilter, statusFilter, branchFilter]);

  useEffect(() => {
    if (activeTab !== "activity") return;
    let active = true;
    fetch("/api/admin/staff/logs?limit=100", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load logs.");
        return json;
      })
      .then((json) => {
        if (active) setLogs(json.logs ?? []);
      })
      .catch((err) => {
        if (active) {
          toasts.error(
            "Failed to load activity logs",
            err instanceof Error ? err.message : undefined
          );
        }
      })
      .finally(() => {
        if (active) setLogsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeTab, toasts]);

  const runStatusAction = async (
    row: StaffRow,
    action: "ACTIVATE" | "DEACTIVATE" | "BLOCK" | "UNBLOCK",
    reason?: string
  ) => {
    setBusyId(row.id);
    try {
      const res = await fetch(
        `/api/admin/staff/${encodeURIComponent(row.id)}/status`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, reason }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update status.");
      toasts.success(json.message || "Staff status updated.");
      setBlockTarget(null);
      setBlockReason("");
      await fetchStaff();
    } catch (err) {
      toasts.error(
        "Status update failed",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleResendInvite = async (row: StaffRow) => {
    setBusyId(row.id);
    try {
      const res = await fetch(
        `/api/admin/staff/${encodeURIComponent(row.id)}/resend-invite`,
        { method: "POST" }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to resend invite.");
      toasts.success(json.message || "Invitation resent.");
      if (json.invitation?.devSetupUrl) {
        setDevLinkModal({
          title: "Invitation Setup Link (Dev Mode)",
          email: row.email,
          url: json.invitation.devSetupUrl,
        });
      }
      await fetchStaff();
    } catch (err) {
      toasts.error(
        "Resend failed",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleResetPassword = async (row: StaffRow) => {
    setBusyId(row.id);
    try {
      const res = await fetch(
        `/api/admin/staff/${encodeURIComponent(row.id)}/reset-password`,
        { method: "POST" }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to send reset link.");
      toasts.success(json.message || "Password reset link sent.");
      if (json.invitation?.devSetupUrl) {
        setDevLinkModal({
          title: "Password Reset Link (Dev Mode)",
          email: row.email,
          url: json.invitation.devSetupUrl,
        });
      }
    } catch (err) {
      toasts.error(
        "Password reset failed",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const res = await fetch(
        `/api/admin/staff/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete staff.");
      toasts.success(json.message || "Staff member deleted.");
      setDeleteTarget(null);
      await fetchStaff();
    } catch (err) {
      toasts.error(
        "Delete failed",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setBusyId(null);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toasts.success("Link copied to clipboard.");
    } catch {
      toasts.error("Could not copy automatically. Please select and copy.");
    }
  };

  const kpiCards = [
    {
      label: "Total Staff",
      value: usage?.totalStaff ?? 0,
      hint: `${usage?.blockedStaff ?? 0} blocked`,
      tone: "text-[#0B224B]",
    },
    {
      label: "Active Staff",
      value: usage?.activeStaff ?? 0,
      hint: "Signed in & active",
      tone: "text-emerald-700",
    },
    {
      label: "Invited Staff",
      value: usage?.invitedStaff ?? 0,
      hint: "Awaiting setup",
      tone: "text-amber-700",
    },
    {
      label: "Inactive Staff",
      value: usage?.inactiveStaff ?? 0,
      hint: "Seats available",
      tone: "text-slate-600",
    },
    {
      label: "Free Staff Limit",
      value: `${usage?.occupiedSeats ?? 0} / ${usage?.freeStaffLimit ?? 3}`,
      hint: `${usage?.freeStaffRemaining ?? 3} free remaining`,
      tone: "text-[#1D6BFF]",
    },
    {
      label: "Additional Staff",
      value: usage?.additionalStaffCount ?? 0,
      hint: `Future price: ₹${usage?.futureSeatPriceInr ?? 500}/person (no charge now)`,
      tone:
        (usage?.additionalStaffCount ?? 0) > 0
          ? "text-indigo-700"
          : "text-slate-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-[#0B224B]">
            <Users size={24} className="text-[#1D6BFF]" />
            Staff Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Invite, assign branches, control permissions, and monitor staff
            across your organisation.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              activeTab === "directory" ? fetchStaff() : fetchLogs()
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B224B] hover:border-[#1D6BFF] hover:text-[#1D6BFF] cursor-pointer"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setModalMode("create");
              setEditingStaff(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D6BFF] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0B52B5] cursor-pointer"
          >
            <Plus size={16} />
            Add Staff
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              {card.label}
            </p>
            <p className={`mt-1.5 text-2xl font-extrabold ${card.tone}`}>
              {card.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">{card.hint}</p>
          </div>
        ))}
      </div>

      {/* Phase 1 Notice */}
      <div className="flex flex-col justify-between gap-2 rounded-2xl border border-blue-200/70 bg-blue-50/70 px-4 py-3 text-xs text-[#0B224B] sm:flex-row sm:items-center">
        <p>
          <strong>Staff Pricing Policy (Phase 1):</strong> Your first{" "}
          <strong>{usage?.freeStaffLimit ?? 3} active staff</strong> are free
          organisation-wide. Additional staff can be added without payment right
          now (future rate:{" "}
          <strong>₹{usage?.futureSeatPriceInr ?? 500}/person</strong>).
        </p>
        {(usage?.additionalStaffCount ?? 0) > 0 && (
          <span className="inline-flex shrink-0 rounded-full bg-white px-3 py-1 font-bold text-[#1D6BFF] ring-1 ring-blue-200">
            Est. future: ₹
            {(usage?.futureEstimatedMonthlyChargeInr ?? 0).toLocaleString(
              "en-IN"
            )}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200/80">
        <button
          type="button"
          onClick={() => setActiveTab("directory")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
            activeTab === "directory"
              ? "border-[#1D6BFF] text-[#1D6BFF]"
              : "border-transparent text-slate-500 hover:text-[#0B224B]"
          }`}
        >
          <Users size={15} />
          Staff Directory ({staff.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("activity")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
            activeTab === "activity"
              ? "border-[#1D6BFF] text-[#1D6BFF]"
              : "border-transparent text-slate-500 hover:text-[#0B224B]"
          }`}
        >
          <Activity size={15} />
          Activity Logs
        </button>
      </div>

      {activeTab === "directory" ? (
        <>
          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#1D6BFF] focus:ring-2 focus:ring-[#1D6BFF]/15"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none focus:border-[#1D6BFF]"
            >
              <option value="">All Roles</option>
              {STAFF_ROLES.map((r) => (
                <option key={r} value={r}>
                  {STAFF_ROLE_LABELS[r]}
                </option>
              ))}
            </select>
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none focus:border-[#1D6BFF]"
            >
              <option value="">All Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none focus:border-[#1D6BFF]"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INVITED">Invited</option>
              <option value="INACTIVE">Inactive</option>
              <option value="BLOCKED">Blocked</option>
            </select>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            {loading ? (
              <div className="flex items-center justify-center p-12 text-sm text-slate-500">
                <Loader2
                  size={18}
                  className="mr-2 animate-spin text-[#1D6BFF]"
                />
                Loading staff directory...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-slate-100 bg-[#F4F7FC]/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Staff Name</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Branch</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Joined Date</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {staff.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-12 text-center text-sm text-slate-500"
                        >
                          No staff members found. Click{" "}
                          <strong>Add Staff</strong> to invite your first team
                          member.
                        </td>
                      </tr>
                    ) : (
                      staff.map((row) => {
                        const busy = busyId === row.id;
                        return (
                          <tr key={row.id} className="hover:bg-[#F4F7FC]/40">
                            <td className="px-5 py-3.5">
                              <p className="font-bold text-[#0B224B]">
                                {row.fullName}
                              </p>
                              <p className="text-xs text-slate-500">
                                {row.phone || "—"}
                              </p>
                            </td>
                            <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                              {row.email}
                            </td>
                            <td className="px-5 py-3.5">
                              <StatusBadge value={row.role} />
                            </td>
                            <td className="px-5 py-3.5 text-xs">
                              {row.branch ? (
                                <>
                                  <p className="font-bold text-[#0B224B]">
                                    {row.branch.name}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#1D6BFF]">
                                    {row.branch.code}
                                  </p>
                                </>
                              ) : (
                                <span className="text-slate-400">
                                  Unassigned
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-3.5">
                              <StatusBadge value={row.status} />
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                              {row.joinedAt
                                ? new Date(row.joinedAt).toLocaleDateString(
                                    "en-IN"
                                  )
                                : "Pending"}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                aria-label={`Actions for ${row.fullName}`}
                                aria-haspopup="menu"
                                aria-expanded={actionMenu?.row.id === row.id}
                                disabled={busy}
                                onClick={(e) => toggleActionMenu(e, row)}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer disabled:opacity-50 ${
                                  actionMenu?.row.id === row.id
                                    ? "border-[#1D6BFF]/40 bg-blue-50 text-[#1D6BFF]"
                                    : "border-transparent text-slate-500 hover:border-slate-200 hover:bg-slate-100 hover:text-[#0B224B]"
                                }`}
                              >
                                {busy ? (
                                  <Loader2 size={15} className="animate-spin" />
                                ) : (
                                  <MoreVertical size={17} />
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {logsLoading ? (
            <div className="flex items-center justify-center p-12 text-sm text-slate-500">
              <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
              Loading activity logs...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-100 bg-[#F4F7FC]/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-5 py-3.5">Actor</th>
                    <th className="px-5 py-3.5">Target</th>
                    <th className="px-5 py-3.5">Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {logs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        No organisation activity logs yet.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#F4F7FC]/40">
                        <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                          {new Date(log.createdAt).toLocaleString("en-IN")}
                        </td>
                        <td className="px-5 py-3 font-bold text-[#0B224B]">
                          {log.action.replaceAll("_", " ")}
                        </td>
                        <td className="px-5 py-3">
                          <span className="font-semibold text-slate-700">
                            {log.actorEmail}
                          </span>
                          <span className="block text-[10px] text-slate-400">
                            {log.actorRole}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-500">
                          {log.targetType}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge value={log.outcome} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AddEditStaffModal
        open={modalOpen}
        mode={modalMode}
        initialData={editingStaff}
        branches={branches}
        permissionCatalog={permissionCatalog}
        defaultRolePermissions={defaultRolePermissions}
        occupiedSeats={usage?.occupiedSeats ?? 0}
        freeStaffLimit={usage?.freeStaffLimit ?? 3}
        futureSeatPriceInr={usage?.futureSeatPriceInr ?? 500}
        onClose={() => setModalOpen(false)}
        onSaved={({ message, devSetupUrl, email }) => {
          toasts.success(message);
          if (devSetupUrl && email) {
            setDevLinkModal({
              title: "Staff Invitation Link (Dev Mode)",
              email,
              url: devSetupUrl,
            });
          }
          void fetchStaff();
        }}
      />

      {/* View Profile Modal */}
      <StaffProfileModal
        staffId={viewingStaffId}
        onClose={() => setViewingStaffId(null)}
      />

      {/* Block Modal */}
      {blockTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B224B]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[440px] rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <h3 className="text-base font-extrabold text-[#0B224B]">
                Block {blockTarget.fullName}?
              </h3>
              <button
                type="button"
                onClick={() => setBlockTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              This will immediately revoke active sessions and prevent sign-in
              until you unblock the account.
            </p>
            <textarea
              rows={3}
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Reason for blocking (optional)"
              className="mt-4 w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm outline-none focus:border-rose-400 focus:bg-white"
            />
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setBlockTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === blockTarget.id}
                onClick={() =>
                  runStatusAction(blockTarget, "BLOCK", blockReason)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {busyId === blockTarget.id && (
                  <Loader2 size={13} className="animate-spin" />
                )}
                Confirm Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B224B]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[440px] rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-base font-extrabold text-[#0B224B]">
              Delete {deleteTarget.fullName}?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              This permanently removes{" "}
              <strong>{deleteTarget.email}</strong>, revokes all active sessions
              and invitations, and frees up their seat. This action cannot be
              undone.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {busyId === deleteTarget.id && (
                  <Loader2 size={13} className="animate-spin" />
                )}
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dev Invitation Link Modal (when SMTP is not configured in dev) */}
      {devLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B224B]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[520px] rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#0B224B]">
                  {devLinkModal.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  SMTP is not configured locally. Share this one-time link with{" "}
                  <strong>{devLinkModal.email}</strong>:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDevLinkModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-4 break-all rounded-xl border border-slate-200 bg-[#F4F7FC] p-3 font-mono text-xs text-[#0B224B]">
              {devLinkModal.url}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard(devLinkModal.url)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D6BFF] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B52B5] cursor-pointer"
              >
                <Copy size={13} />
                Copy Link
              </button>
              <button
                type="button"
                onClick={() => setDevLinkModal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3-Dot Row Actions Dropdown */}
      {actionMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setActionMenu(null)}
          />
          <div
            role="menu"
            style={{
              top: actionMenu.top,
              left: actionMenu.left,
              transform: actionMenu.openUp ? "translateY(-100%)" : undefined,
            }}
            className="fixed z-50 w-[212px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_18px_42px_-12px_rgba(11,34,75,0.28)]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setViewingStaffId(actionMenu.row.id);
                setActionMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0B224B] transition hover:bg-blue-50 hover:text-[#1D6BFF] cursor-pointer"
            >
              <Eye size={15} className="shrink-0 text-slate-400" />
              View Profile
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const row = actionMenu.row;
                setModalMode("edit");
                setEditingStaff({
                  id: row.id,
                  fullName: row.fullName,
                  email: row.email,
                  phone: row.phone,
                  role: row.role,
                  branchId: row.branchId,
                  permissions: row.permissions,
                  status: row.status,
                });
                setModalOpen(true);
                setActionMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0B224B] transition hover:bg-blue-50 hover:text-[#1D6BFF] cursor-pointer"
            >
              <Edit3 size={15} className="shrink-0 text-slate-400" />
              Edit Staff
            </button>

            {actionMenu.row.status === "INVITED" && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const row = actionMenu.row;
                  setActionMenu(null);
                  void handleResendInvite(row);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-amber-700 transition hover:bg-amber-50 cursor-pointer"
              >
                <Mail size={15} className="shrink-0" />
                Resend Invitation
              </button>
            )}

            {actionMenu.row.status === "ACTIVE" && (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const row = actionMenu.row;
                    setActionMenu(null);
                    void handleResetPassword(row);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0B224B] transition hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                >
                  <KeyRound size={15} className="shrink-0 text-indigo-500" />
                  Reset Password
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const row = actionMenu.row;
                    setActionMenu(null);
                    void runStatusAction(row, "DEACTIVATE");
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0B224B] transition hover:bg-slate-100 cursor-pointer"
                >
                  <UserMinus size={15} className="shrink-0 text-slate-500" />
                  Deactivate Staff
                </button>
              </>
            )}

            {actionMenu.row.status === "INACTIVE" && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const row = actionMenu.row;
                  setActionMenu(null);
                  void runStatusAction(row, "ACTIVATE");
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 cursor-pointer"
              >
                <UserCheck size={15} className="shrink-0" />
                Activate Staff
              </button>
            )}

            {actionMenu.row.status === "BLOCKED" ? (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const row = actionMenu.row;
                  setActionMenu(null);
                  void runStatusAction(row, "UNBLOCK");
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 cursor-pointer"
              >
                <CheckCircle2 size={15} className="shrink-0" />
                Unblock Staff
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setBlockTarget(actionMenu.row);
                  setBlockReason("");
                  setActionMenu(null);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-50 cursor-pointer"
              >
                <Ban size={15} className="shrink-0" />
                Block Staff
              </button>
            )}

            <div className="my-1 border-t border-slate-100" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setDeleteTarget(actionMenu.row);
                setActionMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition hover:bg-red-50 cursor-pointer"
            >
              <Trash2 size={15} className="shrink-0" />
              Delete Staff
            </button>
          </div>
        </>
      )}

      <ToastViewport toasts={toasts.toasts} onDismiss={toasts.dismiss} />
    </div>
  );
}
