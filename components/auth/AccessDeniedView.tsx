"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, LogOut, ShieldAlert } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import ImpersonationBanner from "@/components/auth/ImpersonationBanner";

interface AccessDeniedViewProps {
  title?: string;
  description: string;
  currentRole: string;
  authorizedHref: string;
  authorizedLabel: string;
  logoutRedirectTo: string;
  impersonatedAdminName?: string;
}

export default function AccessDeniedView({
  title = "Access Denied",
  description,
  currentRole,
  authorizedHref,
  authorizedLabel,
  logoutRedirectTo,
  impersonatedAdminName,
}: AccessDeniedViewProps) {
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      window.location.replace(logoutRedirectTo);
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F8FF] text-[#0A2453]">
      {impersonatedAdminName && (
        <ImpersonationBanner adminName={impersonatedAdminName} />
      )}
      <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-[460px] rounded-3xl border border-[#DCE8F8] bg-white p-8 text-center shadow-[0_24px_60px_-20px_rgba(10,36,83,0.16)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
          <ShieldAlert size={28} />
        </div>

        <p className="mt-4 text-xs font-extrabold uppercase tracking-widest text-red-600">
          403 Forbidden
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0A2453]">
          {title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#526582]">
          {description}
        </p>

        <div className="mt-4 inline-flex items-center rounded-full bg-[#EEF5FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1565D8]">
          Current Role: {currentRole.replaceAll("_", " ")}
        </div>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href={authorizedHref}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1565D8] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0E56C9]"
          >
            <ArrowLeft size={15} />
            {authorizedLabel}
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DCE8F8] bg-[#F8FBFF] px-5 py-2.5 text-sm font-bold text-[#0A2453] transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60 cursor-pointer"
          >
            {signingOut ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <LogOut size={15} />
            )}
            Sign Out
          </button>
        </div>
      </div>
    </main>
    </div>
  );
}
