import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getServerSession } from "@/lib/auth/guards";
import { getDefaultRedirectForRole } from "@/lib/auth/roles";

async function OrgDashboardRedirectGate(): Promise<React.ReactNode> {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  redirect(getDefaultRedirectForRole(session.user.role));
  return null;
}

export default function OrgDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-sm font-semibold text-[#526582]">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1565D8]" />
          Redirecting to your dashboard...
        </div>
      }
    >
      <OrgDashboardRedirectGate />
    </Suspense>
  );
}
