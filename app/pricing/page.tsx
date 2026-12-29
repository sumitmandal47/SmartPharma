import type { Metadata } from "next";
import PricingInteractiveShell from "../src/components/page/pricing/PricingInteractiveShell";
import PricingAddOns from "../src/components/page/pricing/PricingAddOns";
import BillingInfo from "../src/components/page/pricing/BillingInfo";
import PricingFaq from "../src/components/page/pricing/PricingFaq";
import PricingCta from "../src/components/page/pricing/PricingCta";

export const metadata: Metadata = {
  title: "Pricing | Smart Pharma Network",
  description:
    "Explore illustrative Starter, Professional, and Enterprise subscription previews, detailed feature comparisons, add-on branch estimates, add-ons, and billing FAQs.",
};

export default function PricingPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <PricingInteractiveShell />
      <PricingAddOns />
      <BillingInfo />
      <PricingFaq />
      <PricingCta />
    </main>
  );
}
