"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Boxes,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Pill,
  ReceiptText,
  RotateCcw,
  ShoppingCart,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import type { AuthenticatedUser } from "@/lib/auth/guards";
import { ROLE_LABELS } from "@/lib/auth/roles";
import ImpersonationBanner from "@/components/auth/ImpersonationBanner";

interface StaffShellProps {
  user: AuthenticatedUser;
  impersonatedBy?: string;
  children: React.ReactNode;
}

interface StaffNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
  permission?: string;
}

const ALL_STAFF_NAV_ITEMS: readonly StaffNavItem[] = [
  {
    label: "Dashboard",
    href: "/staff/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "POS / Billing",
    href: "/staff/dashboard/pos",
    icon: ShoppingCart,
    permission: "pos:billing",
  },
  {
    label: "Medicine Search",
    href: "/staff/dashboard/medicines",
    icon: Pill,
    permission: "medicine:search",
  },
  {
    label: "Inventory",
    href: "/staff/dashboard/inventory",
    icon: Boxes,
    permission: "inventory:view",
  },
  {
    label: "Sales Report",
    href: "/staff/dashboard/sales-report",
    icon: ReceiptText,
    permission: "sales:view",
  },
  {
    label: "Customers",
    href: "/staff/dashboard/customers",
    icon: Users,
    permission: "customers:view",
  },
  {
    label: "Returns",
    href: "/staff/dashboard/returns",
    icon: RotateCcw,
    permission: "returns:view",
  },
  {
    label: "Notifications",
    href: "/staff/dashboard/notifications",
    icon: Bell,
    permission: "notifications:view",
  },
];

export default function StaffShell({
  user,
  impersonatedBy,
  children,
}: StaffShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const roleLabel = ROLE_LABELS[user.role] ?? "Staff";

  // Show only modules permitted by the Organisation Admin
  const visibleNavItems = ALL_STAFF_NAV_ITEMS.filter(
    (item) =>
      !item.permission ||
      item.permission === "profile:view" ||
      user.permissions.includes(item.permission)
  );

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
    <div className="flex h-full flex-col bg-[#0F3372] text-white">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
        <Link href="/staff/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0EA5E9] shadow-sm">
            <UserCheck size={18} />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-tight">Smart Pharma</p>
            <p className="text-[11px] font-medium text-sky-200/80">
              {roleLabel} Portal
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
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/staff/dashboard"
              ? pathname === "/staff/dashboard"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#0EA5E9] text-white shadow-sm"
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
          href="/staff/dashboard/profile"
          onClick={() => setSidebarOpen(false)}
          className={`mb-3 block rounded-xl px-3 py-2.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/60 ${
            pathname === "/staff/dashboard/profile"
              ? "bg-white/15 ring-1 ring-sky-300/40"
              : "bg-white/8 hover:bg-white/14"
          }`}
        >
          <p className="truncate text-sm font-bold text-white">{user.name}</p>
          <p className="truncate text-xs text-sky-200/75">{user.email}</p>
          <span className="mt-1.5 inline-flex items-center rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-100">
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
    <div className="flex min-h-screen bg-[#F4F8FF] text-[#0A2453]">
      <aside className="hidden w-[256px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F3372]/60 backdrop-blur-xs"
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
                Branch Operations
              </p>
              <p className="text-sm font-extrabold text-[#0A2453]">
                {roleLabel} Dashboard
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8F8] bg-[#F8FBFF] px-3.5 py-1.5 text-xs font-bold text-[#0A2453] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60 cursor-pointer"
          >
            {signingOut ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <LogOut size={13} />
            )}
            Sign Out
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1240px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
