import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requirePagePlatformSession } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/auth/roles";
import OrganizationsManager from "@/components/admin/OrganizationsManager";

async function OrganizationsGate() {
  const session = await requirePagePlatformSession();
  if (
    !hasPermission(
      session.user.role,
      session.user.permissions,
      "organizations:read"
    )
  ) {
    redirect("/admin/dashboard?error=forbidden");
  }

  return (
    <OrganizationsManager
      canCreate={hasPermission(
        session.user.role,
        session.user.permissions,
        "organizations:create"
      )}
      canUpdate={hasPermission(
        session.user.role,
        session.user.permissions,
        "organizations:update"
      )}
      canSuspend={hasPermission(
        session.user.role,
        session.user.permissions,
        "organizations:suspend"
      )}
    />
  );
}

export default function OrganizationsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#526582]">Loading organizations...</div>}>
      <OrganizationsGate />
    </Suspense>
  );
}
