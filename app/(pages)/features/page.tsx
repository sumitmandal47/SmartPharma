import FeaturesCta from "@/app/src/components/page/features/FeaturesCta";
import FeaturesExplorer from "@/app/src/components/page/features/FeaturesExplorer";
import FeaturesHero from "@/app/src/components/page/features/FeaturesHero";
import type { Metadata } from "next";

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
