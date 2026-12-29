import type { Metadata } from "next";
import MedicineIntelligenceContent from "../../src/components/page/services/medicine-intelligence/MedicineIntelligenceContent";

export const metadata: Metadata = {
  title: "Medicine Intelligence | Smart Pharma Network",
  description:
    "Search any medicine for complete composition, salt/ingredient details, verified alternatives, manufacturer profiles, and nearby authorized stockists & dealers.",
  keywords: [
    "Medicine Intelligence",
    "Medicine Salt Composition",
    "Medicine Alternative Finder",
    "Nearby Pharma Stockist",
    "Smart Pharma Network",
  ],
};

export default function MedicineIntelligencePage() {
  return (
    <main className="overflow-x-clip bg-white">
      <MedicineIntelligenceContent />
    </main>
  );
}
