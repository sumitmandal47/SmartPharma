"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Copy,
  GitBranch,
  Loader2,
  Mail,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";

interface OrgSummary {
  id: string;
  companyName: string;
  slug: string;
  businessEmail: string;
  phone: string;
  gstNumber: string | null;
  owner: {
    fullName: string;
    email: string;
    phone: string;
  };
  status: string;
  branchCount: number;
  branches: Array<{
    id: string;
    name: string;
    code: string;
    city: string;
    state: string;
    isMainBranch: boolean;
    status: string;
  }>;
  subscription: {
    id: string;
    plan: string;
    status: string;
    billingCycle: string;
    maxBranches: number;
    maxUsers: number;
  } | null;
  pendingInvitation: {
    id: string;
    email: string;
    expiresAt: string;
  } | null;
  createdAt: string;
}

interface OrganizationsManagerProps {
  canCreate: boolean;
  canUpdate: boolean;
  canSuspend: boolean;
}

const INITIAL_FORM = {
  companyName: "",
  businessEmail: "",
  phone: "",
  gstNumber: "",
  addrLine1: "",
  addrLine2: "",
  addrCity: "",
  addrState: "",
  addrPincode: "",
  ownerName: "",
  ownerEmail: "",
  ownerPhone: "",
  branchName: "Main Branch",
  branchCode: "HQ01",
  branchPhone: "",
  branchEmail: "",
  branchDrugLicense: "",
  branchLine1: "",
  branchCity: "",
  branchState: "",
  branchPincode: "",
  plan: "TRIAL" as "TRIAL" | "STARTER" | "GROWTH" | "ENTERPRISE",
  billingCycle: "MONTHLY" as "MONTHLY" | "YEARLY",
};

export default function OrganizationsManager({
  canCreate,
  canUpdate,
  canSuspend,
}: OrganizationsManagerProps) {
  const [orgs, setOrgs] = useState<OrgSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [sameAddress, setSameAddress] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    message: string;
    devSetupUrl?: string;
  } | null>(null);

  const loadOrganizations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/organizations", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to load organizations.");
      setOrgs(data.organizations ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load organizations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrganizations();
  }, [loadOrganizations]);

  const setField = <K extends keyof typeof INITIAL_FORM>(
    key: K,
    value: (typeof INITIAL_FORM)[K]
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFeedback(null);

    try {
      const payload = {
        companyName: form.companyName,
        businessEmail: form.businessEmail,
        phone: form.phone,
        gstNumber: form.gstNumber,
        address: {
          line1: form.addrLine1,
          line2: form.addrLine2 || undefined,
          city: form.addrCity,
          state: form.addrState,
          pincode: form.addrPincode,
          country: "India",
        },
        owner: {
          fullName: form.ownerName,
          email: form.ownerEmail,
          phone: form.ownerPhone,
        },
        initialBranch: {
          name: form.branchName,
          code: form.branchCode,
          phone: form.branchPhone || form.phone,
          email: form.branchEmail || "",
          drugLicenseNumber: form.branchDrugLicense || undefined,
          address: sameAddress
            ? {
                line1: form.addrLine1,
                city: form.addrCity,
                state: form.addrState,
                pincode: form.addrPincode,
                country: "India",
              }
            : {
                line1: form.branchLine1,
                city: form.branchCity,
                state: form.branchState,
                pincode: form.branchPincode,
                country: "India",
              },
        },
        subscription: {
          plan: form.plan,
          billingCycle: form.billingCycle,
        },
      };

      const res = await fetch("/api/admin/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstErr = data.details
          ? (Object.values(data.details).flat()[0] as string | undefined)
          : undefined;
        throw new Error(
          firstErr || data.error || "Failed to register organization."
        );
      }

      setFeedback({
        message: data.invitation?.emailSent
          ? `${data.organization.companyName} registered! Branch ${data.branch.code} created and 24-hour invitation emailed to ${data.ownerUser.email}.`
          : `${data.organization.companyName} registered with branch ${data.branch.code}. ${
              data.invitation?.devSetupUrl
                ? "SMTP is not configured — share the dev setup link below with the owner."
                : "Configure SMTP to send the password setup email automatically."
            }`,
        devSetupUrl: data.invitation?.devSetupUrl,
      });

      setForm(INITIAL_FORM);
      setShowForm(false);
      await loadOrganizations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to register organization."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSuspend = async (org: OrgSummary) => {
    const nextStatus = org.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    setBusyId(org.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/organizations/${org.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to update organization.");
      setFeedback({
        message: `${org.companyName} status changed to ${nextStatus}.`,
      });
      await loadOrganizations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update organization."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleResendInvite = async (org: OrgSummary) => {
    setBusyId(org.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/organizations/${org.id}/resend-invite`,
        { method: "POST" }
      );
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to resend invitation.");
      setFeedback({
        message: data.invitation?.emailSent
          ? `Fresh 24-hour invitation emailed to ${org.owner.email}.`
          : `Fresh 24-hour invitation generated for ${org.owner.email}.`,
        devSetupUrl: data.invitation?.devSetupUrl,
      });
      await loadOrganizations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to resend invitation."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2453]">
            Organizations
          </h1>
          <p className="mt-1 text-sm text-[#526582]">
            Onboard pharmacy tenants with their initial branch, subscription,
            and Organization Admin invitation.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#1565D8] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0E56C9] cursor-pointer"
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? "Cancel" : "Register Organization"}
          </button>
        )}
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

      {feedback && (
        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
            <span>{feedback.message}</span>
          </div>
          {feedback.devSetupUrl && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs text-[#0A2453] ring-1 ring-emerald-200">
              <span className="font-bold text-amber-700">Dev setup link:</span>
              <code className="break-all font-mono">
                {feedback.devSetupUrl}
              </code>
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard
                    ?.writeText(feedback.devSetupUrl!)
                    .catch(() => {})
                }
                className="ml-auto inline-flex items-center gap-1 rounded-md bg-[#EEF5FF] px-2 py-1 font-bold text-[#1565D8] cursor-pointer"
              >
                <Copy size={12} /> Copy
              </button>
            </div>
          )}
        </div>
      )}

      {showForm && canCreate && (
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#DCE8F8] bg-white p-6 shadow-sm"
        >
          <div>
            <h2 className="text-lg font-extrabold text-[#0A2453]">
              Register New Pharmacy Organization
            </h2>
            <p className="text-xs text-[#526582]">
              Creates the organization, main branch, initial subscription,
              Organization Admin account, and sends a 24-hour password setup
              invitation.
            </p>
          </div>

          {/* Company Details */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-extrabold uppercase tracking-wider text-[#1565D8]">
              1. Company Details
            </legend>
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setField("companyName", e.target.value)}
                placeholder="Company Name *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <input
                type="email"
                required
                value={form.businessEmail}
                onChange={(e) => setField("businessEmail", e.target.value)}
                placeholder="Business Email *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="Business Phone *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={form.gstNumber}
                onChange={(e) =>
                  setField("gstNumber", e.target.value.toUpperCase())
                }
                placeholder="GST Number (optional, 15 chars)"
                maxLength={15}
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm uppercase focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                required
                value={form.addrLine1}
                onChange={(e) => setField("addrLine1", e.target.value)}
                placeholder="Address Line 1 *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none md:col-span-2"
              />
              <input
                type="text"
                required
                value={form.addrCity}
                onChange={(e) => setField("addrCity", e.target.value)}
                placeholder="City *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={form.addrState}
                  onChange={(e) => setField("addrState", e.target.value)}
                  placeholder="State *"
                  className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={form.addrPincode}
                  onChange={(e) => setField("addrPincode", e.target.value)}
                  placeholder="Pincode *"
                  className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </fieldset>

          {/* Owner Details */}
          <fieldset className="space-y-3 border-t border-[#E6EFFA] pt-5">
            <legend className="text-xs font-extrabold uppercase tracking-wider text-[#1565D8]">
              2. Owner (Organization Admin) Details
            </legend>
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
              <input
                type="text"
                required
                value={form.ownerName}
                onChange={(e) => setField("ownerName", e.target.value)}
                placeholder="Owner Full Name *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <input
                type="email"
                required
                value={form.ownerEmail}
                onChange={(e) => setField("ownerEmail", e.target.value)}
                placeholder="Owner Email (Login ID) *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <input
                type="tel"
                required
                value={form.ownerPhone}
                onChange={(e) => setField("ownerPhone", e.target.value)}
                placeholder="Owner Phone *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
            </div>
          </fieldset>

          {/* Initial Branch & Plan */}
          <fieldset className="space-y-3 border-t border-[#E6EFFA] pt-5">
            <legend className="text-xs font-extrabold uppercase tracking-wider text-[#1565D8]">
              3. Initial Branch &amp; Subscription Plan
            </legend>
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
              <input
                type="text"
                required
                value={form.branchName}
                onChange={(e) => setField("branchName", e.target.value)}
                placeholder="Branch Name *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                required
                value={form.branchCode}
                onChange={(e) =>
                  setField("branchCode", e.target.value.toUpperCase())
                }
                placeholder="Branch Code (e.g. HQ01) *"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm uppercase focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={form.branchDrugLicense}
                onChange={(e) => setField("branchDrugLicense", e.target.value)}
                placeholder="Drug License No. (optional)"
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none"
              />
              <select
                value={form.plan}
                onChange={(e) =>
                  setField(
                    "plan",
                    e.target.value as
                      | "TRIAL"
                      | "STARTER"
                      | "GROWTH"
                      | "ENTERPRISE"
                  )
                }
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-semibold focus:border-[#1565D8] focus:bg-white focus:outline-none"
              >
                <option value="TRIAL">Plan: Trial (14 days)</option>
                <option value="STARTER">Plan: Starter</option>
                <option value="GROWTH">Plan: Growth</option>
                <option value="ENTERPRISE">Plan: Enterprise</option>
              </select>
              <select
                value={form.billingCycle}
                onChange={(e) =>
                  setField("billingCycle", e.target.value as "MONTHLY" | "YEARLY")
                }
                className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm font-semibold focus:border-[#1565D8] focus:bg-white focus:outline-none"
              >
                <option value="MONTHLY">Monthly Cycle</option>
                <option value="YEARLY">Yearly Cycle</option>
              </select>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#526582]">
                <input
                  type="checkbox"
                  checked={sameAddress}
                  onChange={(e) => setSameAddress(e.target.checked)}
                  className="h-4 w-4 accent-[#1565D8]"
                />
                Branch uses company address
              </label>
            </div>

            {!sameAddress && (
              <div className="grid grid-cols-1 gap-3.5 pt-2 md:grid-cols-2">
                <input
                  type="text"
                  required
                  value={form.branchLine1}
                  onChange={(e) => setField("branchLine1", e.target.value)}
                  placeholder="Branch Address Line 1 *"
                  className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm md:col-span-2"
                />
                <input
                  type="text"
                  required
                  value={form.branchCity}
                  onChange={(e) => setField("branchCity", e.target.value)}
                  placeholder="Branch City *"
                  className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={form.branchState}
                    onChange={(e) => setField("branchState", e.target.value)}
                    placeholder="State *"
                    className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={form.branchPincode}
                    onChange={(e) => setField("branchPincode", e.target.value)}
                    placeholder="Pincode *"
                    className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}
          </fieldset>

          <div className="flex justify-end gap-3 border-t border-[#E6EFFA] pt-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-[#DCE8F8] px-5 py-2 text-sm font-bold text-[#526582] cursor-pointer"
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
                <Building2 size={15} />
              )}
              {submitting
                ? "Onboarding..."
                : "Create Organization & Send Invite"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E6EFFA] px-5 py-4">
          <h2 className="text-base font-extrabold text-[#0A2453]">
            Registered Organizations ({orgs.length})
          </h2>
          <button
            type="button"
            onClick={loadOrganizations}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1565D8] hover:underline cursor-pointer"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-10 text-sm text-[#526582]">
            <Loader2 size={17} className="mr-2 animate-spin text-[#1565D8]" />
            Loading organizations...
          </div>
        ) : orgs.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6E84A3]">
            No pharmacy organizations have been onboarded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E6EFFA] bg-[#F8FBFF] text-xs font-bold uppercase tracking-wider text-[#6E84A3]">
                <tr>
                  <th className="px-5 py-3">Organization</th>
                  <th className="px-5 py-3">Owner</th>
                  <th className="px-5 py-3">Branches</th>
                  <th className="px-5 py-3">Plan</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5FF]">
                {orgs.map((org) => (
                  <tr key={org.id} className="hover:bg-[#F8FBFF]/60">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#0A2453]">
                        {org.companyName}
                      </div>
                      <div className="text-xs text-[#526582]">
                        {org.businessEmail}
                      </div>
                      {org.gstNumber && (
                        <div className="text-[11px] font-mono text-[#6E84A3]">
                          GST: {org.gstNumber}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-bold text-[#334155]">
                        {org.owner.fullName}
                      </div>
                      <div className="text-[#526582]">{org.owner.email}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span className="inline-flex items-center gap-1 font-bold text-[#0A2453]">
                        <GitBranch size={13} className="text-[#1565D8]" />
                        {org.branchCount}
                      </span>
                      {org.branches[0] && (
                        <div className="text-[11px] text-[#6E84A3]">
                          {org.branches[0].name} ({org.branches[0].code})
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {org.subscription ? (
                        <>
                          <div className="font-bold text-[#0A2453]">
                            {org.subscription.plan}
                          </div>
                          <StatusBadge value={org.subscription.status} />
                        </>
                      ) : (
                        <span className="text-[#8BA0BD]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={org.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {canUpdate && org.status === "PENDING_SETUP" && (
                          <button
                            type="button"
                            disabled={busyId === org.id}
                            onClick={() => handleResendInvite(org)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
                          >
                            <Mail size={12} /> Resend Invite
                          </button>
                        )}
                        {canSuspend && (
                          <button
                            type="button"
                            disabled={busyId === org.id}
                            onClick={() => handleToggleSuspend(org)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold disabled:opacity-50 cursor-pointer ${
                              org.status === "SUSPENDED"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                            }`}
                          >
                            {org.status === "SUSPENDED" ? (
                              <>
                                <PlayCircle size={12} /> Activate
                              </>
                            ) : (
                              <>
                                <PauseCircle size={12} /> Suspend
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
