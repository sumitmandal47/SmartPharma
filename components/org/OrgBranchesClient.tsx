"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  GitBranch,
  Loader2,
  MapPin,
  Phone,
  Plus,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ToastViewport, useToasts } from "@/components/ui/ToastProvider";

export interface OrgBranchItem {
  id: string;
  name: string;
  code: string;
  phone: string;
  email: string | null;
  drugLicenseNumber: string | null;
  address: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  isMainBranch: boolean;
  status: string;
}

interface OrgBranchesClientProps {
  initialBranches: OrgBranchItem[];
  maxBranches: number;
  planName: string;
  canCreate: boolean;
}

const PHONE_REGEX = /^[+]?[\d\s\-()]{8,20}$/;

export default function OrgBranchesClient({
  initialBranches,
  maxBranches,
  planName,
  canCreate,
}: OrgBranchesClientProps) {
  const toasts = useToasts();
  const [branches, setBranches] = useState<OrgBranchItem[]>(initialBranches);
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [drugLicenseNumber, setDrugLicenseNumber] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("India");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const limitReached = maxBranches > 0 && branches.length >= maxBranches;

  const resetForm = () => {
    setName("");
    setCode("");
    setPhone("");
    setEmail("");
    setDrugLicenseNumber("");
    setLine1("");
    setCity("");
    setState("");
    setPincode("");
    setCountry("India");
    setError(null);
    setFieldErrors({});
  };

  const openModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) {
      next.name = "Branch name must be at least 2 characters.";
    }
    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (cleanCode.length < 2) {
      next.code = "Enter a valid branch code (e.g. BR02).";
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      next.phone = "Enter a valid phone number (8–20 digits).";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (line1.trim().length < 3) {
      next.line1 = "Street address is required.";
    }
    if (city.trim().length < 2) {
      next.city = "City is required.";
    }
    if (state.trim().length < 2) {
      next.state = "State is required.";
    }
    if (pincode.trim().length < 4) {
      next.pincode = "Pincode is required.";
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
      const res = await fetch("/api/erp/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          code: code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
          phone: phone.trim(),
          email: email.trim(),
          drugLicenseNumber: drugLicenseNumber.trim(),
          address: {
            line1: line1.trim(),
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
            country: country.trim() || "India",
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Failed to create branch.");
      }

      if (json.branch) {
        setBranches((prev) => [...prev, json.branch as OrgBranchItem]);
      }
      setModalOpen(false);
      toasts.success(
        `Branch "${name.trim()}" created`,
        "You can now assign staff members to this branch."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create branch."
      );
    } finally {
      setSubmitting(false);
    }
  };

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
            <GitBranch size={24} className="text-[#1D6BFF]" />
            Branches
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Using{" "}
            <span className="font-bold text-[#0B224B]">{branches.length}</span>{" "}
            of <span className="font-bold text-[#0B224B]">{maxBranches}</span>{" "}
            allowed branches under your{" "}
            <span className="font-bold text-[#1D6BFF]">{planName}</span> plan.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openModal}
            disabled={limitReached}
            title={
              limitReached
                ? `Branch limit reached (${branches.length}/${maxBranches}). Upgrade your plan to add more.`
                : "Add a new pharmacy branch"
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D6BFF] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0B52B5] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
          >
            <Plus size={16} />
            Add Branch
          </button>
        )}
      </div>

      {limitReached && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          <span>
            You have reached the maximum of{" "}
            <strong>{maxBranches} branches</strong> allowed under your{" "}
            <strong>{planName}</strong> plan.
          </span>
          <Link
            href="/admin/dashboard/org-subscription"
            className="shrink-0 font-bold text-[#1D6BFF] hover:underline"
          >
            View Subscription
          </Link>
        </div>
      )}

      {branches.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          No branches assigned to your account yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => (
            <article
              key={branch.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#0B224B]">
                    {branch.name}
                  </h2>
                  <span className="rounded-md bg-[#F4F7FC] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1D6BFF] ring-1 ring-slate-200/80">
                    {branch.code}
                  </span>
                </div>

                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin size={13} className="shrink-0 text-slate-400" />
                  <span>
                    {branch.address.city}, {branch.address.state}
                  </span>
                </p>

                {branch.phone && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Phone size={13} className="shrink-0 text-slate-400" />
                    <span>{branch.phone}</span>
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                <StatusBadge value={branch.status} />
                {branch.isMainBranch && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1D6BFF] ring-1 ring-inset ring-blue-200">
                    MAIN BRANCH
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Branch Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B224B]/55 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-[620px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1D6BFF]">
                  <GitBranch size={20} />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-[#0B224B]">
                    Add New Branch
                  </h2>
                  <p className="text-xs text-slate-500">
                    Create a pharmacy branch under your organisation ({branches.length}{" "}
                    / {maxBranches} used).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      Branch Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. City Center Branch"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      Branch Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="e.g. BR02"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 font-mono text-sm uppercase text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
                    {fieldErrors.code && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.code}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      Phone Number <span className="text-red-500">*</span>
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
                      Branch Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="branch@pharmacy.com"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      Drug License Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={drugLicenseNumber}
                      onChange={(e) => setDrugLicenseNumber(e.target.value)}
                      placeholder="e.g. MP-20B-123456"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 font-mono text-sm uppercase text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      Street Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      placeholder="Shop no., street, landmark"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
                    {fieldErrors.line1 && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.line1}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Betul"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
                    {fieldErrors.city && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      State <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="e.g. Madhya Pradesh"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
                    {fieldErrors.state && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.state}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      Pincode <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="e.g. 460001"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
                    {fieldErrors.pincode && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.pincode}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                      Country
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                    />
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
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1D6BFF] px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#0B52B5] disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  Create Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ToastViewport toasts={toasts.toasts} onDismiss={toasts.dismiss} />
    </div>
  );
}
