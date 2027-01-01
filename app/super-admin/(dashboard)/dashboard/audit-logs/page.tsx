import { Suspense } from "react";
import { checkPageSuperAdminSession } from "@/lib/auth/guards";
import AuditLogsViewer from "@/components/admin/AuditLogsViewer";

async function AuditLogsGate() {
  const access = await checkPageSuperAdminSession();
  if (!access.allowed) return null;
  return <AuditLogsViewer />;
}

export default function SuperAdminAuditLogsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-[#526582]">
          Loading audit logs...
        </div>
      }
    >
      <AuditLogsGate />
    </Suspense>
  );
}
