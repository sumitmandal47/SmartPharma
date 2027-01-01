"use client";

import { useState } from "react";
import { AlertTriangle, ArrowLeft, Loader2 } from "lucide-react";

interface ImpersonationBannerProps {
  adminName: string;
  adminEmail?: string;
}

export default function ImpersonationBanner({
  adminName,
  adminEmail,
}: ImpersonationBannerProps) {
  const [returning, setReturning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReturn = async () => {
    setReturning(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/stop-impersonating", {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to return to Super Admin.");
      }
      window.location.replace(data.redirectTo || "/super-admin/dashboard/admins");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to restore Super Admin session."
      );
      setReturning(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-950 shadow-sm sm:px-6"
    >
      <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-2.5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-xs font-semibold sm:text-sm">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-200/80 text-amber-800">
            <AlertTriangle size={15} />
          </span>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>
              You are currently logged in as{" "}
              <strong className="font-extrabold text-amber-950">
                {adminName}
              </strong>
              .
            </span>
            {adminEmail && (
              <span className="text-xs font-medium text-amber-800/80">
                ({adminEmail})
              </span>
            )}
            {error && (
              <span className="ml-1 font-bold text-red-700">{error}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleReturn}
          disabled={returning}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#071E46] px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1565D8] disabled:opacity-60 cursor-pointer"
        >
          {returning ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <ArrowLeft size={13} />
          )}
          {returning ? "Restoring..." : "Return to Super Admin"}
        </button>
      </div>
    </div>
  );
}
