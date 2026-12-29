import type { Metadata } from "next";
import RetailManagementContent from "../../src/components/page/services/retail/RetailManagementContent";

export const metadata: Metadata = {
  title: "Retail Management | Smart Pharma Network",
  description:
    "Fast POS billing, stock alerts, batch & expiry tracking, customer refill management, and retail pharmacy business reports in one Smart Pharma platform.",
  keywords: [
    "Pharmacy POS Billing",
    "Retail Pharmacy Software",
    "Medicine Stock Alerts",
    "Batch Expiry Tracking",
    "Smart Pharma Retail Management",
  ],
};

export default function RetailManagementPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <RetailManagementContent />
    </main>
  );
}
