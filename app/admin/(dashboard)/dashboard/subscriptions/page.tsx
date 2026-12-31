import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requirePagePlatformSession } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/auth/roles";
import SubscriptionsManager from "@/components/admin/SubscriptionsManager";

async function SubscriptionsGate() {
  const session = await requirePagePlatformSession();
  if (
    !hasPermission(
      session.user.role,
      session.user.permissions,
      "subscriptions:read"
    )
  ) {
    redirect("/admin/dashboard?error=forbidden");
  }

  return (
    <SubscriptionsManager
      canManage={hasPermission(
        session.user.role,
        session.user.permissions,
        "subscriptions:manage"
      )}
    />
  );
}

export default function SubscriptionsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#526582]">Loading subscriptions...</div>}>
      <SubscriptionsGate />
    </Suspense>
  );
}
