"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CreditCard,
  GitBranch,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Pill,
  Users,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import type { AuthenticatedUser } from "@/lib/auth/guards";
import ImpersonationBanner from "@/components/auth/ImpersonationBanner";

interface OrgAdminShellProps {
  user: AuthenticatedUser;
  impersonatedBy?: string;
  children: React.ReactNode;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },

  // {
  //   label: "Subscription",
  //   href: "/admin/dashboard/org-subscription",
  //   icon: CreditCard,
  // },
  // {
  //   label: "Branches",
  //   href: "/admin/dashboard/org-branches",
  //   icon: GitBranch,
  // },
  {
    label: "Staff Management",
    href: "/admin/dashboard/staff",
    icon: Users,
  },
  {
    label: "Medicines",
    href: "/admin/dashboard/medicines",
    icon: Pill,
  },
];

export default function OrgAdminShell({
  user,
  impersonatedBy,
  children,
}: OrgAdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const roleLabel = "Organisation Admin";

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      window.location.replace("/login");
    } finally {
      setSigningOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B224B] text-white">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D6BFF] shadow-sm">
            <Building2 size={18} />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-tight">Smart Pharma</p>
            <p className="text-[11px] font-medium text-sky-200/80">
              {roleLabel}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-sky-100 hover:bg-white/10 lg:hidden cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin/dashboard"
              ? pathname === "/admin/dashboard"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#1D6BFF] text-white shadow-sm"
                  : "text-sky-100/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/admin/dashboard/org-profile"
          onClick={() => setSidebarOpen(false)}
          className={`mb-3 block rounded-xl px-3 py-2.5 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-400/60 ${
            pathname === "/admin/dashboard/org-profile"
              ? "bg-white/15 ring-1 ring-sky-300/40"
              : "bg-white/8 hover:bg-white/14"
          }`}
        >
          <p className="truncate text-sm font-bold text-white">{user.name}</p>
          <p className="truncate text-xs text-sky-200/75">{user.email}</p>
          <span className="mt-1.5 inline-flex items-center rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
            {roleLabel}
          </span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-sky-100 transition-colors hover:bg-red-500/20 hover:text-red-100 disabled:opacity-60 cursor-pointer"
        >
          {signingOut ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <LogOut size={14} />
          )}
          {signingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F7FC] text-[#0B224B]">
      <aside className="hidden w-[260px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B224B]/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {impersonatedBy && (
          <ImpersonationBanner
            adminName={user.name}
            adminEmail={user.email}
          />
        )}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-[#F4F7FC] text-[#0B224B] lg:hidden cursor-pointer"
            >
              <Menu size={18} />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pharmacy Workspace
              </p>
              <p className="text-sm font-extrabold text-[#0B224B]">
                {roleLabel} Dashboard
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-[#F4F7FC] px-3.5 py-1.5 text-xs font-bold text-[#0B224B] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60 cursor-pointer"
          >
            {signingOut ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <LogOut size={13} />
            )}
            Sign Out
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
