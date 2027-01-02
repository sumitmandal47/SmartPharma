"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  GitBranch,
  Loader2,
  Mail,
  Phone,
  Shield,
  UserCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { getStaffPermissionLabel } from "@/lib/staff/permissions";

interface ProfileData {
  fullName: string;
  email: string;
  phone: string;
  role: string;
  roleLabel: string;
  status: string;
  permissions: string[];
  joinedAt: string | null;
  organization: {
    companyName: string;
    businessEmail: string;
    phone: string;
    city: string;
    state: string;
  };
  branch: {
    name: string;
    code: string;
    phone: string;
    status: string;
    address: { line1: string; city: string; state: string; pincode: string };
  } | null;
}

export default function StaffProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/staff/profile", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load profile.");
        return json.profile as ProfileData;
      })
      .then((p) => {
        if (active) setProfile(p);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Failed to load.");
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
        Loading profile...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error || "Profile unavailable."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-[#0284C7]">
          <UserCircle size={24} />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2453]">My Profile</h1>
          <p className="text-sm text-[#526582]">
            Your account details, assigned branch, and granted permissions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-[#DCE8F8] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#0A2453]">
              {profile.fullName}
            </h2>
            <StatusBadge value={profile.status} />
          </div>
          <div className="mt-2">
            <StatusBadge value={profile.role} label={profile.roleLabel} />
          </div>
          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex items-center gap-2 text-[#526582]">
              <Mail size={15} className="text-[#0EA5E9]" />
              <span>{profile.email}</span>
            </div>
            <div className="flex items-center gap-2 text-[#526582]">
              <Phone size={15} className="text-[#0EA5E9]" />
              <span>{profile.phone || "Not provided"}</span>
            </div>
            <div className="flex items-center gap-2 text-[#526582]">
              <Building2 size={15} className="text-[#0EA5E9]" />
              <span>
                {profile.organization.companyName} ({profile.organization.city},{" "}
                {profile.organization.state})
              </span>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-[#DCE8F8] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0A2453]">
            <GitBranch size={18} className="text-[#0EA5E9]" />
            Assigned Branch
          </h2>
          {profile.branch ? (
            <div className="mt-4 space-y-2 text-sm text-[#526582]">
              <p className="text-base font-bold text-[#0A2453]">
                {profile.branch.name}{" "}
                <span className="ml-1 rounded bg-[#F4F8FF] px-2 py-0.5 font-mono text-xs text-[#0284C7] ring-1 ring-[#DCE8F8]">
                  {profile.branch.code}
                </span>
              </p>
              <p>
                {profile.branch.address.line1}, {profile.branch.address.city},{" "}
                {profile.branch.address.state} – {profile.branch.address.pincode}
              </p>
              <p>{profile.branch.phone}</p>
              <div className="pt-1">
                <StatusBadge value={profile.branch.status} />
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#6E84A3]">No branch assigned.</p>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-[#DCE8F8] bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0A2453]">
          <Shield size={18} className="text-[#0EA5E9]" />
          Granted Permissions ({profile.permissions.length})
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {profile.permissions.map((perm) => (
            <span
              key={perm}
              className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#0284C7] ring-1 ring-inset ring-sky-200"
            >
              {getStaffPermissionLabel(perm)}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
