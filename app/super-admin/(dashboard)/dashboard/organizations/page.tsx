import { Suspense } from "react";
import { checkPageSuperAdminSession } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/auth/roles";
import OrganizationsManager from "@/components/admin/OrganizationsManager";

async function OrganizationsGate() {
  const access = await checkPageSuperAdminSession();
  if (!access.allowed) return null;
  const { user } = access.session;

  return (
    <OrganizationsManager
      canCreate={hasPermission(user.role, user.permissions, "organizations:create")}
      canUpdate={hasPermission(user.role, user.permissions, "organizations:update")}
      canSuspend={hasPermission(user.role, user.permissions, "organizations:suspend")}
    />
  );
}

export default function SuperAdminOrganizationsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-[#526582]">
          Loading organizations...
        </div>
      }
    >
      <OrganizationsGate />
    </Suspense>
  );
}
