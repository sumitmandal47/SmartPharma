import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requirePagePlatformSession } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/auth/roles";
import AuditLogsViewer from "@/components/admin/AuditLogsViewer";

async function AuditLogsGate() {
  const session = await requirePagePlatformSession();
  if (!hasPermission(session.user.role, session.user.permissions, "audit:read")) {
    redirect("/admin/dashboard?error=forbidden");
  }
  return <AuditLogsViewer />;
}

export default function AuditLogsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#526582]">Loading audit logs...</div>}>
      <AuditLogsGate />
    </Suspense>
  );
}
