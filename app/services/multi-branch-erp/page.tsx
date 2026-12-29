import type { Metadata } from "next";
import MultiBranchErpContent from "../../src/components/page/services/multi-branch/MultiBranchErpContent";

export const metadata: Metadata = {
  title: "Multi-Branch ERP | Smart Pharma Network",
  description:
    "Sync unlimited pharmacy stores and warehouses centrally with multi-company GST isolation, inter-branch stock transfers, RBAC roles, centralized purchasing, and executive analytics.",
  keywords: [
    "Multi-Branch Pharmacy ERP",
    "Chain Pharmacy Management",
    "Inter-Branch Stock Transfer",
    "Centralized Pharmacy Inventory",
    "Smart Pharma Multi-Branch ERP",
  ],
};

export default function MultiBranchErpPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <MultiBranchErpContent />
    </main>
  );
}
