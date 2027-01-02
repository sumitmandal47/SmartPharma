import { StaffPermissionGate } from "@/components/staff/StaffPermissionGate";
import StaffMedicineSearchClient from "@/components/staff/StaffMedicineSearchClient";

export default function StaffMedicinesPage() {
  return (
    <StaffPermissionGate permission="medicine:search" title="Medicine Search">
      <StaffMedicineSearchClient />
    </StaffPermissionGate>
  );
}
