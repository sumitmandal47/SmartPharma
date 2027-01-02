import { Boxes } from "lucide-react";
import { StaffPermissionGate } from "@/components/staff/StaffPermissionGate";

export default function StaffInventoryPage() {
  return (
    <StaffPermissionGate permission="inventory:view" title="Inventory">
      <div className="rounded-2xl border border-[#DCE8F8] bg-white p-8 shadow-sm">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-[#0284C7]">
          <Boxes size={22} />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-[#0A2453]">
          Inventory
        </h1>
        <p className="mt-1.5 max-w-xl text-sm text-[#526582]">
          You have permission to access stock levels and expiry batches for your
          assigned branch only.
        </p>
      </div>
    </StaffPermissionGate>
  );
}
