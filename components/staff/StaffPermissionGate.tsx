import { Suspense } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { checkPageStaffSession } from "@/lib/auth/guards";
import Link from "next/link";

export function StaffPermissionGate({
  permission,
  title,
  children,
}: {
  permission: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center rounded-2xl border border-[#DCE8F8] bg-white p-12 text-sm text-[#526582]">
          <Loader2 size={18} className="mr-2 animate-spin text-[#0EA5E9]" />
          Loading {title}...
        </div>
      }
    >
      <GateInner permission={permission} title={title}>
        {children}
      </GateInner>
    </Suspense>
  );
}

async function GateInner({
  permission,
  title,
  children,
}: {
  permission: string;
  title: string;
  children: React.ReactNode;
}) {
  const access = await checkPageStaffSession();
  if (!access.allowed) return null;

  if (
    permission !== "profile:view" &&
    !access.session.user.permissions.includes(permission)
  ) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <ShieldAlert size={24} />
        </span>
        <h2 className="mt-4 text-lg font-extrabold text-[#0A2453]">
          Permission Required
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-[#526582]">
          Your account does not have permission to access{" "}
          <strong>{title}</strong>. Contact your Organisation Admin if you need
          access.
        </p>
        <Link
          href="/staff/dashboard"
          className="mt-5 inline-flex rounded-full bg-[#0F3372] px-5 py-2 text-xs font-bold text-white hover:bg-[#1565D8]"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
