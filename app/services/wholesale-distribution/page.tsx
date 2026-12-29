import type { Metadata } from "next";
import WholesaleDistributionContent from "../../src/components/page/services/wholesale/WholesaleDistributionContent";

export const metadata: Metadata = {
  title: "Wholesale Distribution | Smart Pharma Network",
  description:
    "Streamline B2B pharma wholesale distribution with bulk order slabs, free schemes, distributor & retailer management, warehouse inventory, and outstanding aging ledgers.",
  keywords: [
    "Pharma Wholesale Software",
    "Distributor Ledger Management",
    "Bulk Pharma Orders",
    "Wholesale Pharmacy Inventory",
    "Smart Pharma Wholesale Distribution",
  ],
};

export default function WholesaleDistributionPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <WholesaleDistributionContent />
    </main>
  );
}
