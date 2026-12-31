import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getServerSession } from "@/lib/auth/guards";
import PlatformLoginForm from "@/components/admin/PlatformLoginForm";

export const metadata: Metadata = {
  title: "Super Admin Login | Smart Pharma Network",
  description: "Restricted platform owner sign-in for Smart Pharma Network.",
};

async function SuperAdminLoginGate() {
  const session = await getServerSession();
  if (session?.user.role === "SUPER_ADMIN") {
    redirect("/admin/dashboard");
  }
  return <PlatformLoginForm mode="super-admin" />;
}

export default function SuperAdminLoginPage() {
  return (
    <Suspense fallback={<PlatformLoginForm mode="super-admin" />}>
      <SuperAdminLoginGate />
    </Suspense>
  );
}
