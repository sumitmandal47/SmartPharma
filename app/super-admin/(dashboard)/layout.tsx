import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { checkPageSuperAdminSession } from "@/lib/auth/guards";
import { getDefaultRedirectForRole, getLoginPathForRole } from "@/lib/auth/roles";
import SuperAdminShell from "@/components/super-admin/SuperAdminShell";
import AccessDeniedView from "@/components/auth/AccessDeniedView";

async function ProtectedSuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const access = await checkPageSuperAdminSession();

  if (!access.allowed) {
    const role = access.session.user.role;
    const authorizedHref = getDefaultRedirectForRole(role);
    return (
      <AccessDeniedView
        title="Super Admin Access Required"
        description={access.reason}
        currentRole={role}
        authorizedHref={authorizedHref}
        authorizedLabel={
          authorizedHref === "/login"
            ? "Return to Login"
            : "Go to Your Dashboard"
        }
        logoutRedirectTo={getLoginPathForRole(role)}
        impersonatedAdminName={
          access.session.impersonatedBy ? access.session.user.name : undefined
        }
      />
    );
  }

  return <SuperAdminShell user={access.session.user}>{children}</SuperAdminShell>;
}

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-[#0A2453]">
      <div className="flex items-center gap-3 rounded-2xl border border-[#DCE8F8] bg-white px-6 py-4 shadow-sm">
        <Loader2 size={20} className="animate-spin text-[#1565D8]" />
        <span className="text-sm font-semibold">
          Verifying Super Admin session...
        </span>
      </div>
    </div>
  );
}

export default function SuperAdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProtectedSuperAdminLayout>{children}</ProtectedSuperAdminLayout>
    </Suspense>
  );
}
