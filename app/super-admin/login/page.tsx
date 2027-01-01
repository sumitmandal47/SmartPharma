import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getServerSession } from "@/lib/auth/guards";
import { isSuperAdmin } from "@/lib/auth/roles";
import PlatformLoginForm from "@/components/admin/PlatformLoginForm";

export const metadata: Metadata = {
  title: "Super Admin Login | Smart Pharma Network",
  description: "Restricted platform owner sign-in for Smart Pharma Network.",
};

async function SuperAdminLoginGate() {
  const session = await getServerSession();
  if (session && isSuperAdmin(session.user.role)) {
    redirect("/super-admin/dashboard");
  }

  const warning =
    session && !isSuperAdmin(session.user.role)
      ? "You are currently signed in with a non-Super Admin account. Only the Platform Super Admin can access this portal."
      : null;

  return <PlatformLoginForm mode="super-admin" sessionWarning={warning} />;
}

export default function SuperAdminLoginPage() {
  return (
    <Suspense fallback={<PlatformLoginForm mode="super-admin" />}>
      <SuperAdminLoginGate />
    </Suspense>
  );
}
