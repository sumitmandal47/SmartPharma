import type { Metadata } from "next";
import FeaturesHero from "../src/components/page/features/FeaturesHero";
import FeaturesExplorer from "../src/components/page/features/FeaturesExplorer";
import FeaturesCta from "../src/components/page/features/FeaturesCta";

export const metadata: Metadata = {
  title: "Features | Smart Pharma Network",
  description:
    "Explore 15 pharma software modules: multi-company, multi-branch, retail POS, wholesale, inventory, batch/expiry, medicine database, composition, stockists, GST, reports, roles, and security.",
};

export default function FeaturesPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <FeaturesHero />
      <FeaturesExplorer />
      <FeaturesCta />
    </main>
  );
}
