"use client";

import SuperAdminShell from "@/components/super-admin/SuperAdminShell";
import type { AuthenticatedUser } from "@/lib/auth/guards";

export default function AdminShell({
  user,
  children,
}: {
  user: AuthenticatedUser;
  children: React.ReactNode;
}) {
  return <SuperAdminShell user={user}>{children}</SuperAdminShell>;
}
