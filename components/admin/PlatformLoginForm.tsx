"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";

interface PlatformLoginFormProps {
  mode: "super-admin" | "platform";
}

export default function PlatformLoginForm({ mode }: PlatformLoginFormProps) {
  const router = useRouter();
  const isSuperAdminOnly = mode === "super-admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const signInResult = await authClient.signIn.email({
        email: trimmedEmail,
        password,
        rememberMe: true,
      });

      if (signInResult.error) {
        setError(
          signInResult.error.message || "Invalid email or password."
        );
        return;
      }

      // Server-side authoritative role check (never trust client state)
      const meResponse = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
      });
      const meData = (await meResponse.json().catch(() => null)) as {
        authenticated?: boolean;
        user?: { role?: string; status?: string };
      } | null;

      const role = meData?.user?.role;
      const isAllowed = isSuperAdminOnly
        ? role === "SUPER_ADMIN"
        : role === "SUPER_ADMIN" || role === "ADMIN";

      if (!meResponse.ok || !meData?.authenticated || !isAllowed) {
        await authClient.signOut();
        setError(
          isSuperAdminOnly
            ? "Access denied. Only the Platform Super Admin account can sign in here."
            : "Access denied. This portal is restricted to platform administrators."
        );
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to complete sign-in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#071E46] via-[#0A2453] to-[#123B80] px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#1565D8]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-8 h-96 w-96 rounded-full bg-[#38BDF8]/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-[440px]">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-sky-100 backdrop-blur-sm">
            <ShieldCheck size={14} className="text-[#6EE7B7]" />
            {isSuperAdminOnly
              ? "Platform Owner Portal"
              : "Platform Administration"}
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Smart Pharma Network
          </h1>
          <p className="mt-1.5 text-sm text-sky-100/80">
            {isSuperAdminOnly
              ? "Restricted Super Admin authentication"
              : "Sign in with your platform administrator credentials"}
          </p>
        </div>

        <div className="rounded-3xl border border-white/15 bg-white p-7 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.45)] sm:p-8">
          <h2 className="text-xl font-extrabold text-[#0A2453]">
            {isSuperAdminOnly ? "Super Admin Sign In" : "Admin Sign In"}
          </h2>
          <p className="mt-1 text-xs font-medium text-[#526582]">
            Protected by Better Auth server-side session &amp; role verification.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="platform-email"
                className="mb-1.5 block text-[13px] font-bold text-[#0A2453]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E84A3]"
                />
                <input
                  id="platform-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@smartpharma.com"
                  className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] py-3 pl-10 pr-4 text-sm text-[#0A2453] placeholder:text-[#8BA0BD] transition-all focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="platform-password"
                className="mb-1.5 block text-[13px] font-bold text-[#0A2453]"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E84A3]"
                />
                <input
                  id="platform-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] py-3 pl-10 pr-11 text-sm text-[#0A2453] placeholder:text-[#8BA0BD] transition-all focus:border-[#1565D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#6E84A3] hover:bg-[#EEF5FF] hover:text-[#1565D8] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-medium text-[#B91C1C]"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1565D8] to-[#1D74ED] px-6 py-3 text-sm font-bold text-white shadow-[0_12px_24px_-8px_rgba(21,101,216,0.55)] transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:translate-y-0 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Verifying credentials...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[#E6EFFA] pt-4 text-xs font-semibold text-[#526582]">
            <Link
              href="/home"
              className="inline-flex items-center gap-1 hover:text-[#1565D8]"
            >
              <ArrowLeft size={13} />
              Back to site
            </Link>
            {isSuperAdminOnly ? (
              <Link href="/admin/login" className="hover:text-[#1565D8]">
                Admin Login
              </Link>
            ) : (
              <Link href="/super-admin/login" className="hover:text-[#1565D8]">
                Super Admin Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
