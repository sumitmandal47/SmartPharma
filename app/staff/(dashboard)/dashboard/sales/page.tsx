import { StaffPermissionGate } from "@/components/staff/StaffPermissionGate";
import StaffSalesClient from "@/components/staff/StaffSalesClient";

export default function StaffSalesPage() {
  return (
    <StaffPermissionGate permission="sales:view" title="Sales">
      <StaffSalesClient />
    </StaffPermissionGate>
  );
}
