import { Suspense } from "react";
import { checkPageSuperAdminSession } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/auth/roles";
import SubscriptionsManager from "@/components/admin/SubscriptionsManager";

async function SubscriptionsGate() {
  const access = await checkPageSuperAdminSession();
  if (!access.allowed) return null;
  const { user } = access.session;

  return (
    <SubscriptionsManager
      canManage={hasPermission(user.role, user.permissions, "subscriptions:manage")}
    />
  );
}

export default function SuperAdminSubscriptionsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-[#526582]">
          Loading subscriptions...
        </div>
      }
    >
      <SubscriptionsGate />
    </Suspense>
  );
}
