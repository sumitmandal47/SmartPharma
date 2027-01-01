import { Suspense } from "react";
import { checkPageSuperAdminSession } from "@/lib/auth/guards";
import AdminsManager from "@/components/admin/AdminsManager";

async function AdminsPageGate() {
  const access = await checkPageSuperAdminSession();
  if (!access.allowed) return null;
  return <AdminsManager />;
}

export default function SuperAdminAdminsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-[#526582]">
          Loading admin management...
        </div>
      }
    >
      <AdminsPageGate />
    </Suspense>
  );
}
