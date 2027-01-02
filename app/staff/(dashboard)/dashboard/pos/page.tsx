import { ShoppingCart } from "lucide-react";
import { StaffPermissionGate } from "@/components/staff/StaffPermissionGate";

export default function StaffPosPage() {
  return (
    <StaffPermissionGate permission="pos:billing" title="POS / Billing">
      <div className="rounded-2xl border border-[#DCE8F8] bg-white p-8 shadow-sm">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-[#0284C7]">
          <ShoppingCart size={22} />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-[#0A2453]">
          POS / Billing
        </h1>
        <p className="mt-1.5 max-w-xl text-sm text-[#526582]">
          You have authorized access to branch POS billing. Bills created
          through{" "}
          <code className="rounded bg-[#F4F8FF] px-1.5 py-0.5 font-mono text-xs text-[#0284C7]">
            POST /api/retail/sales
          </code>{" "}
          are automatically isolated to your assigned branch.
        </p>
      </div>
    </StaffPermissionGate>
  );
}
