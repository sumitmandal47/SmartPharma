import { Suspense } from "react";
import { redirect } from "next/navigation";
import { checkPageSuperAdminSession } from "@/lib/auth/guards";

async function LegacyRedirectGate(): Promise<React.ReactNode> {
  const access = await checkPageSuperAdminSession();
  if (access.allowed) {
    redirect("/super-admin/dashboard/audit-logs");
  }
  redirect("/admin/dashboard");
  return null;
}

export default function LegacyAuditLogsPage() {
  return (
    <Suspense fallback={null}>
      <LegacyRedirectGate />
    </Suspense>
  );
}
