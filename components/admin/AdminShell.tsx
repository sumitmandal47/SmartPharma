"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CreditCard,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  ScrollText,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import type { AuthenticatedUser } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/auth/roles";

interface AdminShellProps {
  user: AuthenticatedUser;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  visible: boolean;
}

export default function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      visible: true,
    },
    {
      label: "Platform Admins",
      href: "/admin/dashboard/admins",
      icon: Users,
      visible: user.role === "SUPER_ADMIN",
    },
    {
      label: "Organizations",
      href: "/admin/dashboard/organizations",
      icon: Building2,
      visible: hasPermission(user.role, user.permissions, "organizations:read"),
    },
    {
      label: "Subscriptions",
      href: "/admin/dashboard/subscriptions",
      icon: CreditCard,
      visible: hasPermission(user.role, user.permissions, "subscriptions:read"),
    },
    {
      label: "Audit Logs",
      href: "/admin/dashboard/audit-logs",
      icon: ScrollText,
      visible: hasPermission(user.role, user.permissions, "audit:read"),
    },
  ].filter((item) => item.visible);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.replace(
        user.role === "SUPER_ADMIN" ? "/super-admin/login" : "/admin/login"
      );
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const isActive = (href: string) =>
    href === "/admin/dashboard"
      ? pathname === "/admin/dashboard"
      : pathname === href || pathname.startsWith(`${href}/`);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#071E46] text-white">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1565D8] shadow-sm">
            <ShieldCheck size={19} />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-tight">Smart Pharma</p>
            <p className="text-[11px] font-medium text-sky-200/80">
              {user.role === "SUPER_ADMIN" ? "Super Admin" : "Platform Admin"}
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
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#1565D8] text-white shadow-sm"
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
        <div className="mb-3 rounded-xl bg-white/8 px-3 py-2.5">
          <p className="truncate text-sm font-bold text-white">{user.name}</p>
          <p className="truncate text-xs text-sky-200/75">{user.email}</p>
          <span className="mt-1.5 inline-flex items-center rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            {user.role.replace("_", " ")}
          </span>
        </div>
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
    <div className="flex min-h-screen bg-[#F4F8FF] text-[#0A2453]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[256px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#071E46]/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#DCE8F8] bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE8F8] bg-[#F4F8FF] text-[#0A2453] lg:hidden cursor-pointer"
            >
              <Menu size={18} />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6E84A3]">
                Platform Control Plane
              </p>
              <p className="text-sm font-extrabold text-[#0A2453]">
                Smart Pharma SaaS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/home"
              className="hidden rounded-full border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-1.5 text-xs font-bold text-[#1E3354] hover:border-[#B6D2F7] hover:text-[#1565D8] sm:inline-flex"
            >
              View Website
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
