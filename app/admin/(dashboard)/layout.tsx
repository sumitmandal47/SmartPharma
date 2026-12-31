import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { requirePagePlatformSession } from "@/lib/auth/guards";
import AdminShell from "@/components/admin/AdminShell";

async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requirePagePlatformSession();
  return <AdminShell user={session.user}>{children}</AdminShell>;
}

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-[#0A2453]">
      <div className="flex items-center gap-3 rounded-2xl border border-[#DCE8F8] bg-white px-6 py-4 shadow-sm">
        <Loader2 size={20} className="animate-spin text-[#1565D8]" />
        <span className="text-sm font-semibold">
          Verifying platform session...
        </span>
      </div>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}
