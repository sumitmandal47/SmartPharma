"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { authClient } from "@/lib/auth/auth-client";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

const highlights = [
  {
    icon: Building2,
    title: "Multi-Branch Sync",
    desc: "Manage retail, wholesale and warehouses from one login.",
  },
  {
    icon: Cloud,
    title: "24/7 Cloud Access",
    desc: "Secure access to live billing, stock and ledgers anywhere.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Security",
    desc: "Protected accounts for owners, pharmacists and staff.",
  },
];

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [status, setStatus] = useState<{
    type: "success" | "info" | "error";
    message: string;
  } | null>(null);

  const validate = () => {
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const signInResult = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        rememberMe: true,
      });

      if (signInResult.error) {
        setStatus({
          type: "error",
          message:
            signInResult.error.message || "Invalid email address or password.",
        });
        return;
      }

      const meResponse = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
      });
      const meData = (await meResponse.json().catch(() => null)) as {
        authenticated?: boolean;
        user?: { role?: string; organizationId?: string | null };
      } | null;

      if (!meResponse.ok || !meData?.authenticated || !meData.user) {
        setStatus({
          type: "error",
          message: "Unable to verify your account session.",
        });
        return;
      }
const role = meData.user.role;
if (role === "SUPER_ADMIN") {
  await authClient.signOut();

  setStatus({
    type: "error",
    message:
      "Super Admin accounts cannot sign in here. Please use the Super Admin portal.",
  });

  return;
}

      if (!meData.user.organizationId) {
        await authClient.signOut();
        setStatus({
          type: "error",
          message:
            "No pharmacy organization is linked to this account. Please contact support.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: "Signed in successfully. Redirecting to your workspace...",
      });
      router.replace("/org/dashboard");
      router.refresh();
    } catch {
      setStatus({
        type: "error",
        message: "Unable to connect to the authentication server.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-[calc(100vh-76px)] items-center justify-center overflow-hidden bg-gradient-to-br from-[#F4F9FF] via-[#FBFDFF] to-[#E8F3FF] px-4 py-12 sm:px-6 lg:px-8">
      {/* Subtle decorative glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#1565D8]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-8 h-80 w-80 rounded-full bg-[#6EE7B7]/18 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10 grid w-full max-w-[980px] overflow-hidden rounded-3xl border border-[#DCE8F8] bg-white shadow-[0_24px_60px_-20px_rgba(10,36,83,0.18)] lg:grid-cols-[1.02fr_1fr]"
      >
        {/* Left Brand Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0A2453] via-[#0F3372] to-[#1565D8] p-10 text-white lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#38BDF8]/18 blur-3xl"
          />

          <div className="relative">
            <span className="inline-flex items-center rounded-full bg-white/14 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-100 ring-1 ring-white/20">
              Smart Pharma Cloud
            </span>

            <h1 className="mt-5 text-[2rem] font-extrabold leading-[1.16] tracking-[-0.025em]">
              Welcome back to your pharma workspace
            </h1>
            <p className="mt-3 text-[14.5px] leading-relaxed text-sky-100/85">
              Sign in to manage GST billing, live inventory, medicine
              intelligence, and your distributor network in one place.
            </p>
          </div>

          <div className="relative mt-10 space-y-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm ring-1 ring-white/12"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#93C5FD]">
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-sky-100/80">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <Link
            href="/home"
            className="inline-flex w-fit items-center gap-1.5 text-[13.5px] font-semibold text-[#526582] transition-colors hover:text-[#1565D8]"
          >
            <ArrowLeft size={15} />
            Back to Home
          </Link>

          <div className="mt-5">
            <h2 className="text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#0A2453]">
              Login to Account
            </h2>
            <p className="mt-1.5 text-[14.5px] text-[#526582]">
              Enter your registered email and password to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
            {/* Email Field */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-[13.5px] font-bold text-[#0A2453]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E84A3]"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="you@pharmacy.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-error" : undefined}
                  className={`w-full rounded-xl border bg-[#F8FBFF] py-3 pl-11 pr-4 text-[14.5px] text-[#0A2453] placeholder:text-[#8BA0BD] transition-all focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                      : "border-[#DCE8F8] focus:border-[#1565D8] focus:ring-[#1565D8]/20"
                  }`}
                />
              </div>
              {errors.email && (
                <p
                  id="login-email-error"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#DC2626]"
                >
                  <AlertCircle size={13} />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-[13.5px] font-bold text-[#0A2453]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setStatus({
                      type: "info",
                      message:
                        "Password reset will be available once your authentication API is connected.",
                    })
                  }
                  className="text-xs font-semibold text-[#1565D8] transition-colors hover:text-[#0E56C9] cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E84A3]"
                />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "login-password-error" : undefined
                  }
                  className={`w-full rounded-xl border bg-[#F8FBFF] py-3 pl-11 pr-11 text-[14.5px] text-[#0A2453] placeholder:text-[#8BA0BD] transition-all focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.password
                      ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                      : "border-[#DCE8F8] focus:border-[#1565D8] focus:ring-[#1565D8]/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#6E84A3] transition-colors hover:bg-[#EEF5FF] hover:text-[#1565D8] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p
                  id="login-password-error"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#DC2626]"
                >
                  <AlertCircle size={13} />
                  {errors.password}
                </p>
              )}
            </div>
          

            {/* Status Feedback */}
            {status && (
              <div
                role="status"
                className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] font-medium leading-snug ${
                  status.type === "success"
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                    : status.type === "error"
                      ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                      : "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                )}
                <span>{status.message}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1565D8] to-[#1D74ED] px-6 py-3.5 text-[15px] font-bold text-white shadow-[0_12px_24px_-8px_rgba(21,101,216,0.58)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_-8px_rgba(21,101,216,0.68)] disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:translate-y-0 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Login
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </main>
  );
}
