"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  Info,
  Loader2,
  Shield,
  UserPlus,
  X,
} from "lucide-react";
import { STAFF_ROLE_LABELS, STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";
import type { StaffPermissionMeta } from "@/lib/staff/permissions";

export interface BranchOption {
  id: string;
  name: string;
  code: string;
  status: string;
  city?: string;
  state?: string;
}

export interface EditableStaffMember {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  branchId: string;
  permissions: string[];
  status: string;
}

interface AddEditStaffModalProps {
  open: boolean;
  mode: "create" | "edit";
  initialData?: EditableStaffMember | null;
  branches: BranchOption[];
  permissionCatalog: readonly StaffPermissionMeta[];
  defaultRolePermissions: Record<StaffRole, string[]>;
  occupiedSeats: number;
  freeStaffLimit: number;
  futureSeatPriceInr: number;
  onClose: () => void;
  onSaved: (result: {
    message: string;
    devSetupUrl?: string;
    email?: string;
  }) => void;
}

const PHONE_REGEX = /^[+]?[\d\s\-()]{8,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AddEditStaffModal(props: AddEditStaffModalProps) {
  if (!props.open) return null;
  const formKey = `${props.mode}:${props.initialData?.id ?? "new"}`;
  return <AddEditStaffModalForm key={formKey} {...props} />;
}

function AddEditStaffModalForm({
  mode,
  initialData,
  branches,
  permissionCatalog,
  defaultRolePermissions,
  occupiedSeats,
  freeStaffLimit,
  futureSeatPriceInr,
  onClose,
  onSaved,
}: AddEditStaffModalProps) {
  const activeBranches = branches.filter((b) => b.status === "ACTIVE");

  const [fullName, setFullName] = useState(
    mode === "edit" && initialData ? initialData.fullName : ""
  );
  const [email, setEmail] = useState(
    mode === "edit" && initialData ? initialData.email : ""
  );
  const [phone, setPhone] = useState(
    mode === "edit" && initialData ? initialData.phone : ""
  );
  const [role, setRole] = useState<StaffRole>(
    mode === "edit" && initialData ? initialData.role : "PHARMACIST"
  );
  const [branchId, setBranchId] = useState(
    mode === "edit" && initialData
      ? initialData.branchId
      : activeBranches[0]?.id ?? ""
  );
  const [permissions, setPermissions] = useState<string[]>(
    mode === "edit" && initialData
      ? [...initialData.permissions]
      : [...(defaultRolePermissions.PHARMACIST ?? ["profile:view"])]
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isAboveFreeLimit = mode === "create" && occupiedSeats >= freeStaffLimit;

  const handleRoleChange = (nextRole: StaffRole) => {
    setRole(nextRole);
    setPermissions([...(defaultRolePermissions[nextRole] ?? ["profile:view"])]);
  };

  const togglePermission = (key: string) => {
    if (key === "profile:view") return; // Always enabled for staff
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      next.fullName = "Full name must be at least 2 characters.";
    }
    if (mode === "create" && !EMAIL_REGEX.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      next.phone = "Enter a valid mobile number (8–20 digits).";
    }
    if (!branchId) {
      next.branchId = "Please select a branch.";
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const url =
        mode === "edit" && initialData
          ? `/api/admin/staff/${encodeURIComponent(initialData.id)}`
          : "/api/admin/staff";
      const method = mode === "edit" ? "PATCH" : "POST";

      const payload =
        mode === "edit"
          ? {
              fullName: fullName.trim(),
              phone: phone.trim(),
              role,
              branchId,
              permissions,
            }
          : {
              fullName: fullName.trim(),
              email: email.trim().toLowerCase(),
              phone: phone.trim(),
              role,
              branchId,
              permissions,
            };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Failed to save staff member.");
      }

      if (mode === "edit") {
        onSaved({ message: "Staff details updated successfully." });
      } else {
        const sent = json.invitation?.emailSent;
        onSaved({
          message: sent
            ? `Invitation email sent to ${email.trim().toLowerCase()}.`
            : "Staff account created with status INVITED. Share the setup link below (SMTP not configured).",
          devSetupUrl: json.invitation?.devSetupUrl,
          email: email.trim().toLowerCase(),
        });
      }
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save staff member."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B224B]/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-[680px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1D6BFF]">
              <UserPlus size={20} />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#0B224B]">
                {mode === "edit" ? "Edit Staff Member" : "Add New Staff Member"}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === "edit"
                  ? "Update role, branch assignment, and module permissions."
                  : "Send a secure password-setup invitation link. No plaintext password is sent."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {isAboveFreeLimit && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
                <Info size={16} className="mt-0.5 shrink-0 text-[#1D6BFF]" />
                <div>
                  <p className="font-bold">
                    Exceeds Free Staff Limit ({freeStaffLimit} staff included)
                  </p>
                  <p className="mt-0.5 text-sky-800/90">
                    Future pricing is ₹{futureSeatPriceInr}/person for each
                    additional active staff member. In Phase 1, you can add this
                    staff member now without payment.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  disabled={mode === "edit"}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@pharmacy.com"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15 disabled:cursor-not-allowed disabled:opacity-65"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Staff Role <span className="text-red-500">*</span>
                </label>
                <select
                  value={role}
                  onChange={(e) => handleRoleChange(e.target.value as StaffRole)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                >
                  {STAFF_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {STAFF_ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Branch Assignment <span className="text-red-500">*</span>
                </label>
                {activeBranches.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                    No active branches found. Activate or create a branch first.
                  </div>
                ) : (
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                  >
                    <option value="">Select a branch...</option>
                    {activeBranches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.code}){b.city ? ` · ${b.city}` : ""}
                      </option>
                    ))}
                  </select>
                )}
                {fieldErrors.branchId && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.branchId}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B224B]">
                  <Shield size={14} className="text-[#1D6BFF]" />
                  Module Permissions
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPermissions([
                      ...(defaultRolePermissions[role] ?? ["profile:view"]),
                    ])
                  }
                  className="text-[11px] font-bold text-[#1D6BFF] hover:underline cursor-pointer"
                >
                  Reset to {STAFF_ROLE_LABELS[role]} defaults
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {permissionCatalog.map((perm) => {
                  const checked = permissions.includes(perm.key);
                  const locked = perm.key === "profile:view";
                  return (
                    <button
                      key={perm.key}
                      type="button"
                      disabled={locked}
                      onClick={() => togglePermission(perm.key)}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                        checked
                          ? "border-[#1D6BFF]/40 bg-blue-50/70"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      } ${locked ? "opacity-80 cursor-default" : "cursor-pointer"}`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-[#1D6BFF] bg-[#1D6BFF] text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {checked && <Check size={11} strokeWidth={3} />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-[#0B224B]">
                          {perm.label}
                          {locked && (
                            <span className="ml-1.5 text-[10px] font-medium text-slate-400">
                              (always on)
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">
                          {perm.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || activeBranches.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D6BFF] px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#0B52B5] disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              {mode === "edit" ? "Save Changes" : "Create Staff & Send Invite"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
