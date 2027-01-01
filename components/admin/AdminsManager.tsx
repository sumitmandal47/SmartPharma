"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  ADMIN_ASSIGNABLE_PERMISSIONS,
  PERMISSION_LABELS,
  type AssignablePermission,
} from "@/lib/auth/roles";
import { StatusBadge } from "./StatusBadge";
import OrgAdminsManager from "./OrgAdminsManager";

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: string;
  status: string;
  phone?: string;
  permissions: string[];
  createdAt?: string;
}

interface InvitationFeedback {
  message: string;
  devSetupUrl?: string;
}

export default function AdminsManager() {
  const [activeTab, setActiveTab] = useState<"org" | "platform">("org");
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<InvitationFeedback | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"PENDING_INVITATION" | "SUSPENDED">(
    "PENDING_INVITATION"
  );
  const [selectedPermissions, setSelectedPermissions] = useState<
    AssignablePermission[]
  >(["organizations:read", "organizations:create", "subscriptions:read"]);
  const [submitting, setSubmitting] = useState(false);

  // Edit permissions modal state
  const [editingUser, setEditingUser] = useState<PlatformUser | null>(null);
  const [editPermissions, setEditPermissions] = useState<AssignablePermission[]>(
    []
  );
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load admins.");
      setUsers(data.users ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admins.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load admins.");
        return data;
      })
      .then((data) => {
        if (active) setUsers(data.users ?? []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load admins."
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

  const togglePermission = (
    list: AssignablePermission[],
    setList: (next: AssignablePermission[]) => void,
    perm: AssignablePermission
  ) => {
    setList(
      list.includes(perm) ? list.filter((p) => p !== perm) : [...list, perm]
    );
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    if (selectedPermissions.length === 0) {
      setError("Select at least one permission.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          permissions: selectedPermissions,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstFieldErr = data.details
          ? (Object.values(data.details).flat()[0] as string | undefined)
          : undefined;
        throw new Error(firstFieldErr || data.error || "Failed to create Admin.");
      }

      setFeedback({
        message: data.invitation?.emailSent
          ? `Admin account created and 24-hour invitation emailed to ${data.user.email}.`
          : `Admin account created for ${data.user.email}. ${
              data.invitation?.devSetupUrl
                ? "SMTP is not configured — use the development setup link below."
                : "Configure SMTP to deliver invitation emails automatically."
            }`,
        devSetupUrl: data.invitation?.devSetupUrl,
      });

      setFullName("");
      setEmail("");
      setPhone("");
      setStatus("PENDING_INVITATION");
      setShowCreateForm(false);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create Admin.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSuspend = async (user: PlatformUser) => {
    const nextStatus = user.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    setBusyId(user.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status.");
      setFeedback({
        message: `${user.email} is now ${nextStatus.replaceAll("_", " ")}.`,
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleResendInvite = async (user: PlatformUser) => {
    setBusyId(user.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/resend-invite`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to resend invitation.");
      setFeedback({
        message: data.invitation?.emailSent
          ? `Fresh 24-hour invitation emailed to ${user.email}.`
          : `Fresh 24-hour invitation generated for ${user.email}.`,
        devSetupUrl: data.invitation?.devSetupUrl,
      });
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to resend invitation."
      );
    } finally {
      setBusyId(null);
    }
  };

  const openEditModal = (user: PlatformUser) => {
    setEditingUser(user);
    setEditPermissions(
      user.permissions.filter((p): p is AssignablePermission =>
        (ADMIN_ASSIGNABLE_PERMISSIONS as readonly string[]).includes(p)
      )
    );
  };

  const handleSavePermissions = async () => {
    if (!editingUser) return;
    setSavingEdit(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions: editPermissions }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to update permissions.");
      setFeedback({
        message: `Permissions updated for ${editingUser.email}.`,
      });
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update permissions."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2453]">
            Admin Management
          </h1>
          <p className="mt-1 text-sm text-[#526582]">
            Manage Organisation Admin accounts, troubleshoot via secure
            impersonation, and delegate Platform Admin permissions.
          </p>
        </div>
        {activeTab === "platform" && (
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#1565D8] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0E56C9] cursor-pointer"
          >
            {showCreateForm ? <X size={16} /> : <Plus size={16} />}
            {showCreateForm ? "Cancel" : "Create Admin"}
          </button>
        )}
      </div>

      {/* Section Tabs */}
      <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-[#DCE8F8] bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab("org")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === "org"
              ? "bg-[#1565D8] text-white shadow-sm"
              : "text-[#526582] hover:bg-[#F4F8FF] hover:text-[#0A2453]"
          }`}
        >
          <Building2 size={14} />
          Organisation Admins
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("platform")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === "platform"
              ? "bg-[#1565D8] text-white shadow-sm"
              : "text-[#526582] hover:bg-[#F4F8FF] hover:text-[#0A2453]"
          }`}
        >
          <ShieldCheck size={14} />
          Platform Admins
        </button>
      </div>

      {activeTab === "org" ? (
        <OrgAdminsManager />
      ) : (
        <>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
            <span>{feedback.message}</span>
          </div>
          {feedback.devSetupUrl && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs text-[#0A2453] ring-1 ring-emerald-200">
              <span className="font-bold text-amber-700">Dev setup link:</span>
              <code className="break-all font-mono">{feedback.devSetupUrl}</code>
              <button
                type="button"
                onClick={() => copyText(feedback.devSetupUrl!)}
                className="ml-auto inline-flex items-center gap-1 rounded-md bg-[#EEF5FF] px-2 py-1 font-bold text-[#1565D8] hover:bg-[#DCE8F8] cursor-pointer"
              >
                <Copy size={12} /> Copy
              </button>
            </div>
          )}
        </div>
      )}

      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-5 rounded-2xl border border-[#DCE8F8] bg-white p-6 shadow-sm"
        >
          <div>
            <h2 className="text-lg font-extrabold text-[#0A2453]">
              Invite Platform Admin
            </h2>
            <p className="text-xs text-[#526582]">
              No plaintext password is created or emailed. The Admin receives a
              one-time 24-hour password setup link.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Priya Sharma"
                className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya@smartpharma.com"
                className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                Initial Account Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "PENDING_INVITATION" | "SUSPENDED"
                  )
                }
                className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
              >
                <option value="PENDING_INVITATION">
                  Pending Invitation (Send setup link)
                </option>
                <option value="SUSPENDED">Suspended (Hold onboarding)</option>
              </select>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold text-[#0A2453]">
              Permissions * (Admins can never manage Super Admin or other Admins)
            </p>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {ADMIN_ASSIGNABLE_PERMISSIONS.map((perm) => {
                const checked = selectedPermissions.includes(perm);
                return (
                  <label
                    key={perm}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                      checked
                        ? "border-[#1565D8] bg-[#EEF5FF]"
                        : "border-[#DCE8F8] bg-[#F8FBFF] hover:bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        togglePermission(
                          selectedPermissions,
                          setSelectedPermissions,
                          perm
                        )
                      }
                      className="mt-0.5 h-4 w-4 accent-[#1565D8]"
                    />
                    <span className="text-xs">
                      <span className="block font-bold text-[#0A2453]">
                        {PERMISSION_LABELS[perm].label}
                      </span>
                      <span className="text-[#526582]">
                        {PERMISSION_LABELS[perm].description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-[#E6EFFA] pt-4">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-full border border-[#DCE8F8] px-5 py-2 text-sm font-bold text-[#526582] hover:bg-[#F8FBFF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-6 py-2 text-sm font-bold text-white hover:bg-[#0E56C9] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Mail size={15} />
              )}
              {submitting ? "Creating..." : "Create & Send Invite"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E6EFFA] px-5 py-4">
          <h2 className="text-base font-extrabold text-[#0A2453]">
            Platform Accounts ({users.length})
          </h2>
          <button
            type="button"
            onClick={loadUsers}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1565D8] hover:underline cursor-pointer"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-10 text-sm text-[#526582]">
            <Loader2 size={17} className="mr-2 animate-spin text-[#1565D8]" />
            Loading platform accounts...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E6EFFA] bg-[#F8FBFF] text-xs font-bold uppercase tracking-wider text-[#6E84A3]">
                <tr>
                  <th className="px-5 py-3">Admin</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Permissions</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5FF]">
                {users.map((u) => {
                  const isSuper = u.role === "SUPER_ADMIN";
                  return (
                    <tr key={u.id} className="hover:bg-[#F8FBFF]/60">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#0A2453]">{u.name}</div>
                        <div className="text-xs text-[#526582]">{u.email}</div>
                        {u.phone && (
                          <div className="text-[11px] text-[#6E84A3]">
                            {u.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={u.role} />
                      </td>
                      <td className="px-5 py-3.5">
                        {isSuper ? (
                          <span className="text-xs font-semibold text-indigo-700">
                            All Platform Permissions
                          </span>
                        ) : u.permissions.length === 0 ? (
                          <span className="text-xs text-[#8BA0BD]">None</span>
                        ) : (
                          <div className="flex max-w-[300px] flex-wrap gap-1">
                            {u.permissions.map((perm) => (
                              <span
                                key={perm}
                                className="rounded-md bg-[#EEF5FF] px-2 py-0.5 text-[11px] font-semibold text-[#1565D8]"
                              >
                                {perm}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={u.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isSuper ? (
                          <span className="text-xs font-medium text-[#8BA0BD]">
                            Protected
                          </span>
                        ) : (
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(u)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#DCE8F8] bg-white px-2.5 py-1.5 text-xs font-bold text-[#0A2453] hover:border-[#1565D8] hover:text-[#1565D8] cursor-pointer"
                            >
                              <Shield size={12} /> Permissions
                            </button>
                            {(!u.emailVerified ||
                              u.status === "PENDING_INVITATION") && (
                              <button
                                type="button"
                                disabled={busyId === u.id}
                                onClick={() => handleResendInvite(u)}
                                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
                              >
                                <Mail size={12} /> Invite
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busyId === u.id}
                              onClick={() => handleToggleSuspend(u)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold disabled:opacity-50 cursor-pointer ${
                                u.status === "SUSPENDED"
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                              }`}
                            >
                              {u.status === "SUSPENDED" ? (
                                <>
                                  <PlayCircle size={12} /> Activate
                                </>
                              ) : (
                                <>
                                  <PauseCircle size={12} /> Suspend
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Permissions Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071E46]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[540px] rounded-2xl border border-[#DCE8F8] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#0A2453]">
                  Edit Admin Permissions
                </h3>
                <p className="text-xs text-[#526582]">
                  {editingUser.name} ({editingUser.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-lg p-1 text-[#6E84A3] hover:bg-[#F8FBFF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 max-h-[340px] space-y-2 overflow-y-auto pr-1">
              {ADMIN_ASSIGNABLE_PERMISSIONS.map((perm) => {
                const checked = editPermissions.includes(perm);
                return (
                  <label
                    key={perm}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 ${
                      checked
                        ? "border-[#1565D8] bg-[#EEF5FF]"
                        : "border-[#DCE8F8] bg-[#F8FBFF]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        togglePermission(
                          editPermissions,
                          setEditPermissions,
                          perm
                        )
                      }
                      className="mt-0.5 h-4 w-4 accent-[#1565D8]"
                    />
                    <span className="text-xs">
                      <span className="block font-bold text-[#0A2453]">
                        {PERMISSION_LABELS[perm].label}
                      </span>
                      <span className="text-[#526582]">
                        {PERMISSION_LABELS[perm].description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end gap-2.5 border-t border-[#E6EFFA] pt-4">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-full border border-[#DCE8F8] px-4 py-2 text-xs font-bold text-[#526582] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingEdit}
                onClick={handleSavePermissions}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1565D8] px-5 py-2 text-xs font-bold text-white hover:bg-[#0E56C9] disabled:opacity-60 cursor-pointer"
              >
                {savingEdit && <Loader2 size={13} className="animate-spin" />}
                Save Permissions
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
