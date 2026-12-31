import { Suspense } from "react";
import { requirePageSuperAdminSession } from "@/lib/auth/guards";
import AdminsManager from "@/components/admin/AdminsManager";

async function AdminsPageGate() {
  await requirePageSuperAdminSession();
  return <AdminsManager />;
}

export default function PlatformAdminsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#526582]">Loading platform admins...</div>}>
      <AdminsPageGate />
    </Suspense>
  );
}
