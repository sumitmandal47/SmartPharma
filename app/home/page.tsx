import type { Metadata } from "next";
import Hero from "../src/components/page/Hero";
import TrustedBrands from "../src/components/page/TrustedBrands";
import HomeChallenges from "../src/components/page/home/HomeChallenges";
import HomeSolution from "../src/components/page/home/HomeSolution";
import HomeSoftwareOverview from "../src/components/page/home/HomeSoftwareOverview";
import HomeRetailVsWholesale from "../src/components/page/home/HomeRetailVsWholesale";
import HomeMultiBranch from "../src/components/page/home/HomeMultiBranch";
import HomeWorkflow from "../src/components/page/home/HomeWorkflow";
import HomeBenefits from "../src/components/page/home/HomeBenefits";
import MedicineIntelligence from "../src/components/page/MedicineIntelligence";
import HomeTestimonials from "../src/components/page/home/HomeTestimonials";
import CTA from "../src/components/page/CTA";

export const metadata: Metadata = {
  title: "Home | Smart Pharma Network",
  description:
    "Manage your entire pharma business from one platform. Retail, wholesale, medicine intelligence, multi-branch sync, and pharma networking.",
};

export default function HomeRoutePage() {
  return (
    <main>
      <Hero />
      <TrustedBrands />
      <HomeChallenges />
      <HomeSolution />
      <HomeSoftwareOverview />
      <HomeRetailVsWholesale />
      <HomeMultiBranch />
      <HomeWorkflow />
      <HomeBenefits />
      <MedicineIntelligence />
      <HomeTestimonials />
      <CTA />
    </main>
  );
}
