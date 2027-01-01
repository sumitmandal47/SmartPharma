"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  Building2,
  CheckCircle2,
  Copy,
  GitBranch,
  Loader2,
  LogIn,
  Mail,
  MoreVertical,
  Pencil,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { ToastViewport, useToasts } from "@/components/ui/ToastProvider";

interface OrgSummary {
  id: string;
  companyName: string;
  slug: string;
  businessEmail: string;
  phone: string;
  gstNumber: string | null;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  status: "ACTIVE" | "SUSPENDED" | "PENDING_SETUP";
  branchCount: number;
  staffCount: number;
  subscription: {
    plan: string;
    status: string;
    billingCycle: string;
  } | null;
}

interface OrgAdminRow {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: string;
  status: "ACTIVE" | "SUSPENDED" | "PENDING_INVITATION";
  displayStatus: "ACTIVE" | "BLOCKED" | "SUSPENDED" | "PENDING_INVITATION";
  phone: string;
  organizationId: string | null;
  blockReason: string | null;
  blockedAt: string | null;
  blockedBy: string | null;
  blockedByEmail: string | null;
  unblockedAt: string | null;
  unblockedBy: string | null;
  unblockedByEmail: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  organization: OrgSummary | null;
  pendingInvitation: {
    id: string;
    email: string;
    expiresAt: string;
  } | null;
}

interface SummaryCounts {
  total: number;
  active: number;
  pending: number;
  blocked: number;
}

interface EditFormState {
  fullName: string;
  email: string;
  phone: string;
  status: "ACTIVE" | "SUSPENDED" | "PENDING_INVITATION";
  companyName: string;
  businessEmail: string;
  orgPhone: string;
  gstNumber: string;
  orgStatus: "ACTIVE" | "SUSPENDED" | "PENDING_SETUP";
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

interface OpenMenuState {
  admin: OrgAdminRow;
  top: number;
  left: number;
  flipUp: boolean;
}

const PHONE_REGEX = /^[+]?[\d\s\-()]{8,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export default function OrgAdminsManager() {
  const toast = useToasts();
  const [admins, setAdmins] = useState<OrgAdminRow[]>([]);
  const [summary, setSummary] = useState<SummaryCounts>({
    total: 0,
    active: 0,
    pending: 0,
    blocked: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [inviteLink, setInviteLink] = useState<{
    email: string;
    url: string;
  } | null>(null);

  // Action menu state (fixed positioning to avoid table overflow clipping)
  const [openMenu, setOpenMenu] = useState<OpenMenuState | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Busy row tracker
  const [impersonatingId, setImpersonatingId] = useState<string | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);

  // Edit modal state
  const [editingTarget, setEditingTarget] = useState<OrgAdminRow | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editForm, setEditForm] = useState<EditFormState | null>(null);
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  const [hasOrg, setHasOrg] = useState(false);

  // Block modal state
  const [blockingTarget, setBlockingTarget] = useState<OrgAdminRow | null>(null);
  const [blockReason, setBlockReason] = useState("");
  const [suspendOrg, setSuspendOrg] = useState(true);
  const [blockError, setBlockError] = useState<string | null>(null);
  const [blockSubmitting, setBlockSubmitting] = useState(false);

  // Unblock modal state
  const [unblockingTarget, setUnblockingTarget] = useState<OrgAdminRow | null>(
    null
  );
  const [restoreOrg, setRestoreOrg] = useState(true);
  const [unblockNote, setUnblockNote] = useState("");
  const [unblockError, setUnblockError] = useState<string | null>(null);
  const [unblockSubmitting, setUnblockSubmitting] = useState(false);

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/org-admins", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load organisation admins.");
      }
      setAdmins(data.admins ?? []);
      setSummary(
        data.summary ?? {
          total: 0,
          active: 0,
          pending: 0,
          blocked: 0,
        }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load organisation admins."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/org-admins", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load organisation admins.");
        }
        return data;
      })
      .then((data) => {
        if (!active) return;
        setAdmins(data.admins ?? []);
        setSummary(
          data.summary ?? {
            total: 0,
            active: 0,
            pending: 0,
            blocked: 0,
          }
        );
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load organisation admins."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Close dropdown menu on outside click, Escape, scroll, or resize
  useEffect(() => {
    if (!openMenu) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleDismiss = () => setOpenMenu(null);

    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClick);
    window.addEventListener("scroll", handleDismiss, true);
    window.addEventListener("resize", handleDismiss);

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClick);
      window.removeEventListener("scroll", handleDismiss, true);
      window.removeEventListener("resize", handleDismiss);
    };
  }, [openMenu]);

  const filteredAdmins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return admins.filter((item) => {
      if (statusFilter === "ACTIVE" && item.status !== "ACTIVE") return false;
      if (
        statusFilter === "PENDING" &&
        item.status !== "PENDING_INVITATION"
      )
        return false;
      if (statusFilter === "BLOCKED" && item.status !== "SUSPENDED")
        return false;

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        (item.organization?.companyName ?? "").toLowerCase().includes(q) ||
        (item.organization?.businessEmail ?? "").toLowerCase().includes(q) ||
        (item.organization?.gstNumber ?? "").toLowerCase().includes(q)
      );
    });
  }, [admins, searchQuery, statusFilter]);

  const handleOpenMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    admin: OrgAdminRow
  ) => {
    e.stopPropagation();
    if (openMenu?.admin.id === admin.id) {
      setOpenMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 220;
    const estimatedHeight = 200;
    const spaceBelow = window.innerHeight - rect.bottom;
    const flipUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const left = Math.max(
      12,
      Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
    );
    const top = flipUp ? rect.top - 6 : rect.bottom + 6;

    setOpenMenu({ admin, top, left, flipUp });
  };

  // --- Edit Admin ---
  const openEditModal = async (admin: OrgAdminRow) => {
    setOpenMenu(null);
    setEditingTarget(admin);
    setEditErrors({});
    setEditLoading(true);
    setEditForm(null);

    try {
      const res = await fetch(`/api/admin/org-admins/${admin.id}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load admin details.");
      }
      const loadedAdmin = data.admin;
      const loadedOrg = data.organization;
      setHasOrg(Boolean(loadedOrg));
      setEditForm({
        fullName: loadedAdmin.name ?? "",
        email: loadedAdmin.email ?? "",
        phone: loadedAdmin.phone ?? "",
        status: loadedAdmin.status ?? "ACTIVE",
        companyName: loadedOrg?.companyName ?? "",
        businessEmail: loadedOrg?.businessEmail ?? "",
        orgPhone: loadedOrg?.phone ?? "",
        gstNumber: loadedOrg?.gstNumber ?? "",
        orgStatus: loadedOrg?.status ?? "ACTIVE",
        line1: loadedOrg?.address?.line1 ?? "",
        line2: loadedOrg?.address?.line2 ?? "",
        city: loadedOrg?.address?.city ?? "",
        state: loadedOrg?.address?.state ?? "",
        pincode: loadedOrg?.address?.pincode ?? "",
        country: loadedOrg?.address?.country ?? "India",
      });
    } catch (err) {
      toast.error(
        "Unable to load admin details",
        err instanceof Error ? err.message : "Please try again."
      );
      setEditingTarget(null);
    } finally {
      setEditLoading(false);
    }
  };

  const validateEditForm = (form: EditFormState): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (form.fullName.trim().length < 2) {
      errs.fullName = "Full name must be at least 2 characters.";
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      errs.email = "Enter a valid email address.";
    }
    if (!PHONE_REGEX.test(form.phone.trim())) {
      errs.phone = "Enter a valid phone number (8–20 digits).";
    }
    if (hasOrg) {
      if (form.companyName.trim().length < 2) {
        errs.companyName = "Organisation name is required.";
      }
      if (!EMAIL_REGEX.test(form.businessEmail.trim())) {
        errs.businessEmail = "Enter a valid business email.";
      }
      if (!PHONE_REGEX.test(form.orgPhone.trim())) {
        errs.orgPhone = "Enter a valid organisation phone number.";
      }
      const gst = form.gstNumber.trim().toUpperCase();
      if (gst && !GST_REGEX.test(gst)) {
        errs.gstNumber = "Enter a valid 15-character GST number (or leave blank).";
      }
      if (form.line1.trim().length < 3) {
        errs.line1 = "Address line 1 is required.";
      }
      if (form.city.trim().length < 2) {
        errs.city = "City is required.";
      }
      if (form.state.trim().length < 2) {
        errs.state = "State is required.";
      }
      if (form.pincode.trim().length < 4) {
        errs.pincode = "Pincode is required.";
      }
    }
    return errs;
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTarget || !editForm) return;

    const validation = validateEditForm(editForm);
    setEditErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setEditSaving(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: editForm.fullName.trim(),
        email: editForm.email.trim().toLowerCase(),
        phone: editForm.phone.trim(),
        status: editForm.status,
      };

      if (hasOrg) {
        payload.companyName = editForm.companyName.trim();
        payload.businessEmail = editForm.businessEmail.trim().toLowerCase();
        payload.orgPhone = editForm.orgPhone.trim();
        payload.gstNumber = editForm.gstNumber.trim().toUpperCase();
        payload.orgStatus = editForm.orgStatus;
        payload.address = {
          line1: editForm.line1.trim(),
          line2: editForm.line2.trim() || undefined,
          city: editForm.city.trim(),
          state: editForm.state.trim(),
          pincode: editForm.pincode.trim(),
          country: editForm.country.trim() || "India",
        };
      }

      const res = await fetch(`/api/admin/org-admins/${editingTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstFieldErr = data.details
          ? (Object.values(data.details).flat()[0] as string | undefined)
          : undefined;
        throw new Error(
          firstFieldErr || data.error || "Failed to save changes."
        );
      }

      toast.success(
        "Admin account updated",
        `Changes for ${editForm.fullName.trim()} have been saved.`
      );
      setEditingTarget(null);
      setEditForm(null);
      await loadAdmins();
    } catch (err) {
      toast.error(
        "Update failed",
        err instanceof Error ? err.message : "Could not save changes."
      );
    } finally {
      setEditSaving(false);
    }
  };

  // --- Login as Account (Impersonation) ---
  const handleImpersonate = async (admin: OrgAdminRow) => {
    setOpenMenu(null);
    setImpersonatingId(admin.id);
    try {
      const res = await fetch("/api/admin/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: admin.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to log in as this account.");
      }
      toast.info(
        `Logging in as ${admin.name}...`,
        "Redirecting to their organisation dashboard."
      );
      window.location.replace(data.redirectTo || "/admin/dashboard");
    } catch (err) {
      toast.error(
        "Impersonation failed",
        err instanceof Error ? err.message : "Could not access account."
      );
      setImpersonatingId(null);
    }
  };

  // --- Resend Invitation ---
  const handleResendInvite = async (admin: OrgAdminRow) => {
    setOpenMenu(null);
    setResendingId(admin.id);
    setInviteLink(null);
    try {
      const res = await fetch(
        `/api/admin/org-admins/${admin.id}/resend-invite`,
        { method: "POST" }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to resend invitation.");
      }
      if (data.invitation?.devSetupUrl) {
        setInviteLink({
          email: admin.email,
          url: data.invitation.devSetupUrl,
        });
      }
      toast.success(
        "Invitation sent",
        data.invitation?.emailSent
          ? `Fresh 24-hour setup email sent to ${admin.email}.`
          : `Fresh 24-hour setup link generated for ${admin.email}.`
      );
      await loadAdmins();
    } catch (err) {
      toast.error(
        "Invitation failed",
        err instanceof Error ? err.message : "Could not send invitation."
      );
    } finally {
      setResendingId(null);
    }
  };

  // --- Block Account ---
  const openBlockModal = (admin: OrgAdminRow) => {
    setOpenMenu(null);
    setBlockingTarget(admin);
    setBlockReason("");
    setSuspendOrg(true);
    setBlockError(null);
  };

  const handleConfirmBlock = async (e: FormEvent) => {
    e.preventDefault();
    if (!blockingTarget) return;

    const trimmed = blockReason.trim();
    if (trimmed.length < 5) {
      setBlockError("Please enter a reason for blocking (at least 5 characters).");
      return;
    }

    setBlockSubmitting(true);
    setBlockError(null);
    try {
      const res = await fetch(
        `/api/admin/org-admins/${blockingTarget.id}/block`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reason: trimmed,
            suspendOrganization: suspendOrg,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to block account.");
      }

      toast.success(
        "Account blocked",
        data.message || `${blockingTarget.name} has been blocked.`
      );
      setBlockingTarget(null);
      setBlockReason("");
      await loadAdmins();
    } catch (err) {
      setBlockError(
        err instanceof Error ? err.message : "Failed to block account."
      );
    } finally {
      setBlockSubmitting(false);
    }
  };

  // --- Unblock Account ---
  const openUnblockModal = (admin: OrgAdminRow) => {
    setOpenMenu(null);
    setUnblockingTarget(admin);
    setRestoreOrg(admin.organization?.status === "SUSPENDED");
    setUnblockNote("");
    setUnblockError(null);
  };

  const handleConfirmUnblock = async (e: FormEvent) => {
    e.preventDefault();
    if (!unblockingTarget) return;

    setUnblockSubmitting(true);
    setUnblockError(null);
    try {
      const res = await fetch(
        `/api/admin/org-admins/${unblockingTarget.id}/unblock`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            restoreOrganization: restoreOrg,
            note: unblockNote.trim() || undefined,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to unblock account.");
      }

      toast.success(
        "Account unblocked",
        data.message || `${unblockingTarget.name}'s access has been restored.`
      );
      setUnblockingTarget(null);
      setUnblockNote("");
      await loadAdmins();
    } catch (err) {
      setUnblockError(
        err instanceof Error ? err.message : "Failed to unblock account."
      );
    } finally {
      setUnblockSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE8F8] bg-white px-4 py-3.5 shadow-sm">
          <div className="flex items-center justify-between text-[#6E84A3]">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Total Admins
            </span>
            <Users size={15} className="text-[#1565D8]" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-[#0A2453]">
            {summary.total}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-white px-4 py-3.5 shadow-sm">
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Active
            </span>
            <CheckCircle2 size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">
            {summary.active}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200/80 bg-white px-4 py-3.5 shadow-sm">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Pending
            </span>
            <Mail size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-700">
            {summary.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200/80 bg-white px-4 py-3.5 shadow-sm">
          <div className="flex items-center justify-between text-rose-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Blocked / Suspended
            </span>
            <Ban size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-rose-700">
            {summary.blocked}
          </p>
        </div>
      </div>

      {/* Dev Invite Link Banner */}
      {inviteLink && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-[#0A2453]">
          <span className="font-bold text-amber-800">
            Dev setup link ({inviteLink.email}):
          </span>
          <code className="break-all font-mono">{inviteLink.url}</code>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(inviteLink.url).catch(() => {});
                toast.success("Copied", "Setup link copied to clipboard.");
              }}
              className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-bold text-[#1565D8] ring-1 ring-amber-200 hover:bg-[#EEF5FF] cursor-pointer"
            >
              <Copy size={12} /> Copy
            </button>
            <button
              type="button"
              onClick={() => setInviteLink(null)}
              className="rounded-md p-1 text-amber-700 hover:bg-amber-100 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E84A3]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by admin name, email, phone, organisation, or GST..."
            className="w-full rounded-xl border border-[#DCE8F8] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0A2453] placeholder:text-[#8BA0BD] focus:border-[#1565D8] focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-[#DCE8F8] bg-white px-4 py-2.5 text-sm font-semibold text-[#0A2453] focus:border-[#1565D8] focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING">Pending</option>
          <option value="BLOCKED">Blocked / Suspended</option>
        </select>
        <button
          type="button"
          onClick={loadAdmins}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE8F8] bg-white px-4 py-2.5 text-xs font-bold text-[#0A2453] transition hover:border-[#1565D8] hover:text-[#1565D8] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Organisation Admins Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E6EFFA] px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0A2453]">
              Organisation Admins ({filteredAdmins.length})
            </h2>
            <p className="text-xs text-[#6E84A3]">
              Edit account details, securely log in for troubleshooting, or
              block/unblock access.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12 text-sm text-[#526582]">
            <Loader2 size={18} className="mr-2 animate-spin text-[#1565D8]" />
            Loading organisation admins...
          </div>
        ) : filteredAdmins.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 size={32} className="mx-auto text-[#B6D2F7]" />
            <p className="mt-3 text-sm font-bold text-[#0A2453]">
              {admins.length === 0
                ? "No Organisation Admins yet"
                : "No matching Organisation Admins"}
            </p>
            <p className="mt-1 text-xs text-[#6E84A3]">
              {admins.length === 0
                ? "Register a pharmacy organisation to automatically create its Organisation Admin account."
                : "Try adjusting your search query or status filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E6EFFA] bg-[#F8FBFF] text-xs font-bold uppercase tracking-wider text-[#6E84A3]">
                <tr>
                  <th className="px-5 py-3">Admin</th>
                  <th className="px-5 py-3">Organisation</th>
                  <th className="px-5 py-3">Branches &amp; Plan</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5FF]">
                {filteredAdmins.map((admin) => {
                  const isBusy =
                    impersonatingId === admin.id || resendingId === admin.id;
                  const canImpersonate =
                    admin.status === "ACTIVE" &&
                    admin.organization?.status !== "SUSPENDED";
                  return (
                    <tr
                      key={admin.id}
                      className="transition-colors hover:bg-[#F8FBFF]/70"
                    >
                      <td className="px-5 py-3.5 align-top">
                        <div className="font-bold text-[#0A2453]">
                          {admin.name}
                        </div>
                        <div className="text-xs text-[#526582]">
                          {admin.email}
                        </div>
                        {admin.phone && (
                          <div className="text-[11px] text-[#6E84A3]">
                            {admin.phone}
                          </div>
                        )}
                        {admin.status === "SUSPENDED" && admin.blockReason && (
                          <div className="mt-1.5 inline-flex max-w-[240px] items-start gap-1 rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 ring-1 ring-rose-100">
                            <ShieldAlert size={12} className="mt-0.5 shrink-0" />
                            <span className="line-clamp-2">
                              {admin.blockReason}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-3.5 align-top">
                        {admin.organization ? (
                          <div>
                            <div className="font-bold text-[#0A2453]">
                              {admin.organization.companyName}
                            </div>
                            <div className="text-xs text-[#526582]">
                              {admin.organization.businessEmail}
                            </div>
                            {admin.organization.gstNumber && (
                              <div className="font-mono text-[11px] text-[#6E84A3]">
                                GST: {admin.organization.gstNumber}
                              </div>
                            )}
                            {admin.organization.status === "SUSPENDED" && (
                              <div className="mt-1">
                                <StatusBadge
                                  value="SUSPENDED"
                                  label="Org Suspended"
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[#8BA0BD]">
                            No linked organisation
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 align-top text-xs">
                        {admin.organization ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-3 text-[#334155]">
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <GitBranch
                                  size={12}
                                  className="text-[#1565D8]"
                                />
                                {admin.organization.branchCount}{" "}
                                {admin.organization.branchCount === 1
                                  ? "branch"
                                  : "branches"}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#6E84A3]">
                                <Users size={12} />
                                {admin.organization.staffCount} staff
                              </span>
                            </div>
                            {admin.organization.subscription && (
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-[#0A2453]">
                                  {admin.organization.subscription.plan}
                                </span>
                                <StatusBadge
                                  value={admin.organization.subscription.status}
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#8BA0BD]">—</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 align-top">
                        <StatusBadge value={admin.displayStatus} />
                        {admin.status === "SUSPENDED" && admin.blockedAt && (
                          <div className="mt-1 text-[10px] text-[#6E84A3]">
                            Blocked{" "}
                            {new Date(admin.blockedAt).toLocaleDateString()}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right align-top">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={!canImpersonate || isBusy}
                            title={
                              canImpersonate
                                ? `Log in as ${admin.name}`
                                : admin.status === "PENDING_INVITATION"
                                  ? "Account setup is still pending"
                                  : "Blocked/suspended accounts cannot be impersonated"
                            }
                            onClick={() => handleImpersonate(admin)}
                            className="hidden items-center gap-1 rounded-lg border border-[#DCE8F8] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1565D8] transition hover:border-[#1565D8] hover:bg-[#EEF5FF] disabled:cursor-not-allowed disabled:opacity-45 sm:inline-flex cursor-pointer"
                          >
                            {impersonatingId === admin.id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <LogIn size={13} />
                            )}
                            Login as
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            aria-label={`Actions for ${admin.name}`}
                            aria-haspopup="menu"
                            aria-expanded={openMenu?.admin.id === admin.id}
                            onClick={(e) => handleOpenMenu(e, admin)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE8F8] bg-white text-[#0A2453] transition hover:border-[#1565D8] hover:bg-[#EEF5FF] hover:text-[#1565D8] disabled:opacity-50 cursor-pointer"
                          >
                            {isBusy ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <MoreVertical size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Floating Action Dropdown Menu */}
      {openMenu && (
        <div
          ref={menuRef}
          role="menu"
          style={{
            top: openMenu.top,
            left: openMenu.left,
            transform: openMenu.flipUp ? "translateY(-100%)" : undefined,
          }}
          className="fixed z-50 w-[220px] rounded-2xl border border-[#DCE8F8] bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(10,36,83,0.28)]"
        >
          <div className="border-b border-[#EEF5FF] px-3 py-2">
            <p className="truncate text-xs font-extrabold text-[#0A2453]">
              {openMenu.admin.name}
            </p>
            <p className="truncate text-[10px] text-[#6E84A3]">
              {openMenu.admin.organization?.companyName ?? openMenu.admin.email}
            </p>
          </div>

          <div className="mt-1 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => openEditModal(openMenu.admin)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0A2453] transition hover:bg-[#EEF5FF] hover:text-[#1565D8] cursor-pointer"
            >
              <Pencil size={14} />
              Edit Admin
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={
                openMenu.admin.status !== "ACTIVE" ||
                openMenu.admin.organization?.status === "SUSPENDED"
              }
              onClick={() => handleImpersonate(openMenu.admin)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#1565D8] transition hover:bg-[#EEF5FF] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <LogIn size={14} />
              Login as Account
            </button>

            {openMenu.admin.status === "PENDING_INVITATION" && (
              <button
                type="button"
                role="menuitem"
                onClick={() => handleResendInvite(openMenu.admin)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-amber-700 transition hover:bg-amber-50 cursor-pointer"
              >
                <Mail size={14} />
                Resend Invite
              </button>
            )}

            <div className="my-1 border-t border-[#EEF5FF]" />

            {openMenu.admin.status === "SUSPENDED" ? (
              <button
                type="button"
                role="menuitem"
                onClick={() => openUnblockModal(openMenu.admin)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 cursor-pointer"
              >
                <ShieldCheck size={14} />
                Unblock Account
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={() => openBlockModal(openMenu.admin)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-700 transition hover:bg-red-50 cursor-pointer"
              >
                <Ban size={14} />
                Block Account
              </button>
            )}
          </div>
        </div>
      )}

      {/* Edit Admin Modal */}
      {editingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071E46]/55 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-[680px] flex-col overflow-hidden rounded-3xl border border-[#DCE8F8] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E6EFFA] px-6 py-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#0A2453]">
                  Edit Organisation Admin
                </h3>
                <p className="text-xs text-[#526582]">
                  {editingTarget.name} · Changes stay synchronized between admin
                  and organisation records.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingTarget(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#6E84A3] hover:bg-[#F8FBFF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {editLoading || !editForm ? (
              <div className="flex items-center justify-center p-14 text-sm text-[#526582]">
                <Loader2
                  size={18}
                  className="mr-2 animate-spin text-[#1565D8]"
                />
                Loading account details...
              </div>
            ) : (
              <form
                onSubmit={handleSaveEdit}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                  {/* Admin Account Fields */}
                  <fieldset className="space-y-3.5">
                    <legend className="text-xs font-extrabold uppercase tracking-wider text-[#1565D8]">
                      Admin Account Details
                    </legend>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={editForm.fullName}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              fullName: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                        />
                        {editErrors.fullName && (
                          <p className="mt-1 text-[11px] font-medium text-red-600">
                            {editErrors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={editForm.email}
                          onChange={(e) =>
                            setEditForm({ ...editForm, email: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                        />
                        {editErrors.email && (
                          <p className="mt-1 text-[11px] font-medium text-red-600">
                            {editErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          value={editForm.phone}
                          onChange={(e) =>
                            setEditForm({ ...editForm, phone: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                        />
                        {editErrors.phone && (
                          <p className="mt-1 text-[11px] font-medium text-red-600">
                            {editErrors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                          Account Status
                        </label>
                        <select
                          value={editForm.status}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              status: e.target.value as EditFormState["status"],
                            })
                          }
                          className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-semibold focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="PENDING_INVITATION">
                            Pending Invitation
                          </option>
                          <option value="SUSPENDED">Blocked / Suspended</option>
                        </select>
                      </div>
                    </div>
                  </fieldset>

                  {/* Organisation Fields */}
                  {hasOrg && (
                    <fieldset className="space-y-3.5 border-t border-[#E6EFFA] pt-5">
                      <legend className="text-xs font-extrabold uppercase tracking-wider text-[#1565D8]">
                        Organisation Information
                      </legend>
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                            Organisation Name *
                          </label>
                          <input
                            type="text"
                            value={editForm.companyName}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                companyName: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                          />
                          {editErrors.companyName && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">
                              {editErrors.companyName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                            Business Email *
                          </label>
                          <input
                            type="email"
                            value={editForm.businessEmail}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                businessEmail: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                          />
                          {editErrors.businessEmail && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">
                              {editErrors.businessEmail}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                            Organisation Phone *
                          </label>
                          <input
                            type="tel"
                            value={editForm.orgPhone}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                orgPhone: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                          />
                          {editErrors.orgPhone && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">
                              {editErrors.orgPhone}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                            GST Number (optional)
                          </label>
                          <input
                            type="text"
                            maxLength={15}
                            value={editForm.gstNumber}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                gstNumber: e.target.value.toUpperCase(),
                              })
                            }
                            className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm uppercase focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                          />
                          {editErrors.gstNumber && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">
                              {editErrors.gstNumber}
                            </p>
                          )}
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                            Address Line 1 *
                          </label>
                          <input
                            type="text"
                            value={editForm.line1}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                line1: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                          />
                          {editErrors.line1 && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">
                              {editErrors.line1}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                            Address Line 2
                          </label>
                          <input
                            type="text"
                            value={editForm.line2}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                line2: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                            Organisation Status
                          </label>
                          <select
                            value={editForm.orgStatus}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                orgStatus: e.target
                                  .value as EditFormState["orgStatus"],
                              })
                            }
                            className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-semibold focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                          >
                            <option value="ACTIVE">Active</option>
                            <option value="PENDING_SETUP">Pending Setup</option>
                            <option value="SUSPENDED">Suspended</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                            City *
                          </label>
                          <input
                            type="text"
                            value={editForm.city}
                            onChange={(e) =>
                              setEditForm({ ...editForm, city: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                          />
                          {editErrors.city && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">
                              {editErrors.city}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                              State *
                            </label>
                            <input
                              type="text"
                              value={editForm.state}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  state: e.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                            />
                            {editErrors.state && (
                              <p className="mt-1 text-[11px] font-medium text-red-600">
                                {editErrors.state}
                              </p>
                            )}
                          </div>
                          <div>
                            <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                              Pincode *
                            </label>
                            <input
                              type="text"
                              value={editForm.pincode}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  pincode: e.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                            />
                            {editErrors.pincode && (
                              <p className="mt-1 text-[11px] font-medium text-red-600">
                                {editErrors.pincode}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </fieldset>
                  )}

                  <p className="rounded-xl bg-[#F4F8FF] px-3.5 py-2.5 text-[11px] text-[#526582]">
                    Authentication credentials, password hashes, and session
                    tokens are never exposed or modified from this form.
                  </p>
                </div>

                <div className="flex justify-end gap-2.5 border-t border-[#E6EFFA] px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setEditingTarget(null)}
                    disabled={editSaving}
                    className="rounded-full border border-[#DCE8F8] px-5 py-2 text-xs font-bold text-[#526582] hover:bg-[#F8FBFF] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editSaving}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1565D8] px-6 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0E56C9] disabled:opacity-60 cursor-pointer"
                  >
                    {editSaving && (
                      <Loader2 size={13} className="animate-spin" />
                    )}
                    {editSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Block Account Confirmation Modal */}
      {blockingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071E46]/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleConfirmBlock}
            className="w-full max-w-[500px] rounded-3xl border border-red-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
                <AlertTriangle size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-extrabold text-[#0A2453]">
                  Block Admin Account
                </h3>
                <p className="mt-0.5 text-xs text-[#526582]">
                  Immediately revoke active sessions and prevent sign-in.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBlockingTarget(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-[#6E84A3] hover:bg-[#F8FBFF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-1.5 rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-4 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-[#6E84A3]">Admin Name</span>
                <span className="font-bold text-[#0A2453]">
                  {blockingTarget.name}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6E84A3]">Email</span>
                <span className="font-semibold text-[#334155]">
                  {blockingTarget.email}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6E84A3]">Organisation</span>
                <span className="font-bold text-[#0A2453]">
                  {blockingTarget.organization?.companyName ?? "—"}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="block-reason-input"
                className="mb-1.5 block text-xs font-bold text-[#0A2453]"
              >
                Reason for blocking *
              </label>
              <textarea
                id="block-reason-input"
                required
                rows={3}
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Describe why this account is being blocked (recorded in audit logs)..."
                className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-red-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-200"
              />
            </div>

            {blockingTarget.organization && (
              <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <input
                  type="checkbox"
                  checked={suspendOrg}
                  onChange={(e) => setSuspendOrg(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-red-600"
                />
                <span>
                  <span className="block font-bold">
                    Also suspend organisation &amp; restrict staff/branch access
                  </span>
                  <span className="text-[11px] text-amber-900/80">
                    Follows the platform suspension policy: suspends{" "}
                    <strong>{blockingTarget.organization.companyName}</strong>{" "}
                    and revokes active sessions for its{" "}
                    {blockingTarget.organization.staffCount} staff and{" "}
                    {blockingTarget.organization.branchCount} branch(es).
                  </span>
                </span>
              </label>
            )}

            {blockError && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                <AlertCircle size={14} />
                <span>{blockError}</span>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2.5 border-t border-[#E6EFFA] pt-4">
              <button
                type="button"
                disabled={blockSubmitting}
                onClick={() => setBlockingTarget(null)}
                className="rounded-full border border-[#DCE8F8] px-5 py-2 text-xs font-bold text-[#526582] hover:bg-[#F8FBFF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={blockSubmitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {blockSubmitting ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Ban size={13} />
                )}
                {blockSubmitting ? "Blocking..." : "Confirm Block"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Unblock Account Confirmation Modal */}
      {unblockingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071E46]/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleConfirmUnblock}
            className="w-full max-w-[480px] rounded-3xl border border-emerald-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <ShieldCheck size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-extrabold text-[#0A2453]">
                  Unblock Admin Account
                </h3>
                <p className="mt-0.5 text-xs text-[#526582]">
                  Restore sign-in and workspace access for this account.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUnblockingTarget(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-[#6E84A3] hover:bg-[#F8FBFF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-1.5 rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-4 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-[#6E84A3]">Admin Name</span>
                <span className="font-bold text-[#0A2453]">
                  {unblockingTarget.name}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6E84A3]">Organisation</span>
                <span className="font-bold text-[#0A2453]">
                  {unblockingTarget.organization?.companyName ?? "—"}
                </span>
              </div>
              {unblockingTarget.blockReason && (
                <div className="border-t border-[#E6EFFA] pt-2">
                  <span className="block text-[11px] font-bold text-rose-700">
                    Previous Block Reason:
                  </span>
                  <span className="text-[#334155]">
                    {unblockingTarget.blockReason}
                  </span>
                  {unblockingTarget.blockedByEmail && (
                    <span className="mt-0.5 block text-[10px] text-[#6E84A3]">
                      Blocked by {unblockingTarget.blockedByEmail}
                      {unblockingTarget.blockedAt
                        ? ` on ${new Date(unblockingTarget.blockedAt).toLocaleString()}`
                        : ""}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4">
              <label
                htmlFor="unblock-note-input"
                className="mb-1.5 block text-xs font-bold text-[#0A2453]"
              >
                Resolution Note (optional)
              </label>
              <textarea
                id="unblock-note-input"
                rows={2}
                value={unblockNote}
                onChange={(e) => setUnblockNote(e.target.value)}
                placeholder="Optional note recorded in audit logs..."
                className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            {unblockingTarget.organization?.status === "SUSPENDED" && (
              <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                <input
                  type="checkbox"
                  checked={restoreOrg}
                  onChange={(e) => setRestoreOrg(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-emerald-600"
                />
                <span>
                  <span className="block font-bold">
                    Also reactivate organisation &amp; restore staff access
                  </span>
                  <span className="text-[11px] text-emerald-900/80">
                    Sets{" "}
                    <strong>{unblockingTarget.organization.companyName}</strong>{" "}
                    back to Active so staff and branches can sign in again.
                  </span>
                </span>
              </label>
            )}

            {unblockError && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                <AlertCircle size={14} />
                <span>{unblockError}</span>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2.5 border-t border-[#E6EFFA] pt-4">
              <button
                type="button"
                disabled={unblockSubmitting}
                onClick={() => setUnblockingTarget(null)}
                className="rounded-full border border-[#DCE8F8] px-5 py-2 text-xs font-bold text-[#526582] hover:bg-[#F8FBFF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={unblockSubmitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {unblockSubmitting ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <ShieldCheck size={13} />
                )}
                {unblockSubmitting ? "Restoring..." : "Confirm Unblock"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ToastViewport toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}
