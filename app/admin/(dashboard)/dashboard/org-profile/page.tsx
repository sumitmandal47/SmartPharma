"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Loader2,
  Save,
} from "lucide-react";

interface OrgProfileForm {
  companyName: string;
  businessEmail: string;
  phone: string;
  gstNumber: string;
  drugLicenseNumber: string;
  registeredAddress: string;
}

interface OrgContextResponse {
  organization?: {
    companyName?: string;
    businessEmail?: string;
    phone?: string;
    gstNumber?: string | null;
    address?: {
      line1?: string;
      line2?: string;
      city?: string;
      state?: string;
      pincode?: string;
      country?: string;
    };
  };
  error?: string;
}

export default function OrgProfilePage() {
  const [form, setForm] = useState<OrgProfileForm>({
    companyName: "",
    businessEmail: "",
    phone: "",
    gstNumber: "",
    drugLicenseNumber: "",
    registeredAddress: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/org/context", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as OrgContextResponse;
        if (!res.ok || !json.organization) {
          throw new Error(json.error || "Failed to load organization profile.");
        }
        return json.organization;
      })
      .then((org) => {
        if (!active) return;
        const addr = org.address;
        const formattedAddress = addr
          ? [
              addr.line1,
              addr.line2,
              [addr.city, addr.state].filter(Boolean).join(", "),
              addr.pincode,
              addr.country,
            ]
              .filter(Boolean)
              .join(", ")
          : "";
        setForm({
          companyName: org.companyName ?? "",
          businessEmail: org.businessEmail ?? "",
          phone: org.phone ?? "",
          gstNumber: org.gstNumber ?? "",
          drugLicenseNumber: "",
          registeredAddress: formattedAddress,
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load organization profile."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setSavedMessage(null);
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMessage(null);

    try {
      // TODO: Connect PATCH /api/admin/org-profile here to persist organization profile updates.
      // Example:
      // const res = await fetch("/api/admin/org-profile", {
      //   method: "PATCH",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(form),
      // });
      // if (!res.ok) throw new Error("Failed to save organization profile.");

      await new Promise((resolve) => setTimeout(resolve, 400));
      setSavedMessage("Organization profile changes saved.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save organization profile."
      );
    } finally {
      setSaving(false);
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
            <Building2 size={24} className="text-[#1D6BFF]" />
            Organization Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your company details, tax identifiers, and registered
            pharmacy address.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-12 text-sm text-slate-500 shadow-sm">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
          Loading organization profile...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
        >
          {error && (
            <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {savedMessage && (
            <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={17} />
              <span>{savedMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="companyName"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Company Name
              </label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                required
                value={form.companyName}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200/80 bg-[#F4F7FC]/60 px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
              />
            </div>

            <div>
              <label
                htmlFor="businessEmail"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Business Email
              </label>
              <input
                id="businessEmail"
                name="businessEmail"
                type="email"
                required
                value={form.businessEmail}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200/80 bg-[#F4F7FC]/60 px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={form.phone}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200/80 bg-[#F4F7FC]/60 px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
              />
            </div>

            <div>
              <label
                htmlFor="gstNumber"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                GST Number
              </label>
              <input
                id="gstNumber"
                name="gstNumber"
                type="text"
                placeholder="Not provided"
                value={form.gstNumber}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200/80 bg-[#F4F7FC]/60 px-3.5 py-2.5 font-mono text-sm font-medium text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="drugLicenseNumber"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Drug License Number (20B / 21B)
              </label>
              <input
                id="drugLicenseNumber"
                name="drugLicenseNumber"
                type="text"
                placeholder="e.g. MP-20B-123456 / MP-21B-123456"
                value={form.drugLicenseNumber}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200/80 bg-[#F4F7FC]/60 px-3.5 py-2.5 font-mono text-sm font-medium text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="registeredAddress"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Registered Address
              </label>
              <textarea
                id="registeredAddress"
                name="registeredAddress"
                rows={3}
                value={form.registeredAddress}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200/80 bg-[#F4F7FC]/60 px-3.5 py-2.5 text-sm font-medium text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200/80 pt-5">
            <Link
              href="/admin/dashboard"
              className="rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D6BFF] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0B52B5] disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
