"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";

interface InvitationInfo {
  fullName: string;
  email: string;
  role: string;
  purpose?: "INVITATION" | "PASSWORD_RESET";
  organizationName: string | null;
  expiresAt: string;
}

export default function SetupPasswordClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";

  const [checking, setChecking] = useState(true);
  const [invite, setInvite] = useState<InvitationInfo | null>(null);
  const [invalidReason, setInvalidReason] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneLoginPath, setDoneLoginPath] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setInvalidReason("Invitation token is missing from the link.");
      setChecking(false);
      return;
    }

    let active = true;
    fetch(`/api/invitations/verify?token=${encodeURIComponent(token)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (!res.ok || !data.valid) {
          setInvalidReason(data.error || "Invitation link is not valid.");
        } else {
          setInvite(data.invitation);
        }
      })
      .catch(() => {
        if (active) setInvalidReason("Failed to verify invitation link.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstErr = data.details
          ? (Object.values(data.details).flat()[0] as string | undefined)
          : undefined;
        throw new Error(firstErr || data.error || "Failed to set password.");
      }
      setDoneLoginPath(data.loginPath || "/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#F4F9FF] via-[#FBFDFF] to-[#E8F3FF] px-4 py-12">
      <div className="w-full max-w-[460px] rounded-3xl border border-[#DCE8F8] bg-white p-7 shadow-[0_24px_60px_-20px_rgba(10,36,83,0.18)] sm:p-8">
        <div className="flex items-center gap-2.5 text-[#1565D8]">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FF]">
            <ShieldCheck size={20} />
          </span>
          <div>
            <p className="text-sm font-extrabold text-[#0A2453]">
              Smart Pharma Network
            </p>
            <p className="text-xs font-medium text-[#6E84A3]">
              Secure Account Onboarding
            </p>
          </div>
        </div>

        {checking ? (
          <div className="mt-8 flex items-center justify-center gap-2.5 py-6 text-sm font-semibold text-[#526582]">
            <Loader2 size={18} className="animate-spin text-[#1565D8]" />
            Validating invitation link...
          </div>
        ) : doneLoginPath ? (
          <div className="mt-7 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-extrabold">Account Activated!</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Your password has been saved securely and your email is now
                  verified. You can sign in right away.
                </p>
              </div>
            </div>
            <Link
              href={doneLoginPath}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1565D8] px-6 py-3 text-sm font-bold text-white hover:bg-[#0E56C9]"
            >
              Continue to Sign In
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : invalidReason ? (
          <div className="mt-7 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
              <AlertCircle size={20} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-extrabold">Invitation Unavailable</p>
                <p className="mt-1 text-xs leading-relaxed">{invalidReason}</p>
              </div>
            </div>
            <Link
              href="/home"
              className="flex w-full items-center justify-center rounded-full border border-[#DCE8F8] px-6 py-2.5 text-sm font-bold text-[#0A2453] hover:bg-[#F8FBFF]"
            >
              Return Home
            </Link>
          </div>
        ) : (
          invite && (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <h1 className="text-xl font-extrabold text-[#0A2453]">
                  {invite.purpose === "PASSWORD_RESET"
                    ? "Reset Your Password"
                    : "Create Your Password"}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[#526582]">
                  {invite.purpose === "PASSWORD_RESET" ? (
                    <>
                      Hello, <strong>{invite.fullName}</strong> ({invite.email}).
                      Choose a new password for your{" "}
                      <strong>{invite.role.replaceAll("_", " ")}</strong>{" "}
                      account
                      {invite.organizationName ? (
                        <>
                          {" "}
                          at <strong>{invite.organizationName}</strong>
                        </>
                      ) : null}
                      .
                    </>
                  ) : (
                    <>
                      Welcome, <strong>{invite.fullName}</strong> ({invite.email}).
                      {invite.organizationName ? (
                        <>
                          {" "}
                          Set a password to activate your{" "}
                          <strong>{invite.role.replaceAll("_", " ")}</strong>{" "}
                          account for <strong>{invite.organizationName}</strong>.
                        </>
                      ) : (
                        <>
                          {" "}
                          Set a password to activate your{" "}
                          <strong>{invite.role.replaceAll("_", " ")}</strong>{" "}
                          account.
                        </>
                      )}
                    </>
                  )}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0A2453]">
                  New Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E84A3]"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={10}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 10 chars, upper, lower, number, symbol"
                    className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] py-3 pl-10 pr-11 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[#6E84A3] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0A2453]">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-3 text-sm focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                />
              </div>

              <p className="text-[11px] text-[#6E84A3]">
                Use at least 10 characters with uppercase, lowercase, a number,
                and a special character. Link expires{" "}
                {new Date(invite.expiresAt).toLocaleString()}.
              </p>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1565D8] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0E56C9] disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 size={15} className="animate-spin" />}
                {submitting ? "Activating Account..." : "Activate Account"}
              </button>
            </form>
          )
        )}
      </div>
    </main>
  );
}
