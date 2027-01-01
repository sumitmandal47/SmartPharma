import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { checkPageStaffSession } from "@/lib/auth/guards";
import { getDefaultRedirectForRole, getLoginPathForRole } from "@/lib/auth/roles";
import StaffShell from "@/components/staff/StaffShell";
import AccessDeniedView from "@/components/auth/AccessDeniedView";

async function ProtectedStaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const access = await checkPageStaffSession();

  if (!access.allowed) {
    const role = access.session.user.role;
    const authorizedHref = getDefaultRedirectForRole(role);
    return (
      <AccessDeniedView
        title="Staff Access Required"
        description={access.reason}
        currentRole={role}
        authorizedHref={authorizedHref}
        authorizedLabel={
          authorizedHref === "/login"
            ? "Return to Login"
            : "Go to Your Dashboard"
        }
        logoutRedirectTo={getLoginPathForRole(role)}
      />
    );
  }

  return (
    <StaffShell
      user={access.session.user}
      impersonatedBy={access.session.impersonatedBy}
    >
      {children}
    </StaffShell>
  );
}

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-[#0A2453]">
      <div className="flex items-center gap-3 rounded-2xl border border-[#DCE8F8] bg-white px-6 py-4 shadow-sm">
        <Loader2 size={20} className="animate-spin text-[#0EA5E9]" />
        <span className="text-sm font-semibold">
          Verifying staff session...
        </span>
      </div>
    </div>
  );
}

export default function StaffDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProtectedStaffLayout>{children}</ProtectedStaffLayout>
    </Suspense>
  );
}
