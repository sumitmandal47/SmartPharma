import type { Metadata } from "next";
import ServicesHero from "../src/components/page/services/ServicesHero";
import CoreServicesOverview from "../src/components/page/services/CoreServicesOverview";
import DigitalTransformation from "../src/components/page/services/DigitalTransformation";
import RetailSolutions from "../src/components/page/services/RetailSolutions";
import WholesaleSolutions from "../src/components/page/services/WholesaleSolutions";
import InventoryOptimization from "../src/components/page/services/InventoryOptimization";
import FinancialManagement from "../src/components/page/services/FinancialManagement";
import DealerNetworkSolutions from "../src/components/page/services/DealerNetworkSolutions";
import BusinessAutomation from "../src/components/page/services/BusinessAutomation";
import SetupOnboarding from "../src/components/page/services/SetupOnboarding";
import TrainingAssistance from "../src/components/page/services/TrainingAssistance";
import SupportProcess from "../src/components/page/services/SupportProcess";
import ServicesCta from "../src/components/page/services/ServicesCta";

export const metadata: Metadata = {
  title: "Services | Smart Pharma Network",
  description:
    "Explore Smart Pharma Network services: Retail Management, Wholesale Distribution, Multi-Branch ERP, and Medicine Intelligence — plus onboarding, training, and advisory.",
  keywords: [
    "Smart Pharma Services",
    "Retail Pharmacy Management",
    "Wholesale Pharma Distribution",
    "Multi-Branch Pharmacy ERP",
    "Medicine Intelligence",
  ],
};

export default function ServicesPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <ServicesHero />
      <CoreServicesOverview />
      <DigitalTransformation />
      <RetailSolutions />
      <WholesaleSolutions />
      <InventoryOptimization />
      <FinancialManagement />
      <DealerNetworkSolutions />
      <BusinessAutomation />
      <SetupOnboarding />
      <TrainingAssistance />
      <SupportProcess />
      <ServicesCta />
    </main>
  );
}
