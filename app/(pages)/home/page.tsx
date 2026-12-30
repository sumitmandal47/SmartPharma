import CTA from "@/app/src/components/page/CTA";
import Hero from "@/app/src/components/page/Hero";
import HomeBenefits from "@/app/src/components/page/home/HomeBenefits";
import HomeChallenges from "@/app/src/components/page/home/HomeChallenges";
import HomeMultiBranch from "@/app/src/components/page/home/HomeMultiBranch";
import HomeRetailVsWholesale from "@/app/src/components/page/home/HomeRetailVsWholesale";
import HomeSoftwareOverview from "@/app/src/components/page/home/HomeSoftwareOverview";
import HomeSolution from "@/app/src/components/page/home/HomeSolution";
import HomeTestimonials from "@/app/src/components/page/home/HomeTestimonials";
import HomeWorkflow from "@/app/src/components/page/home/HomeWorkflow";
import MedicineIntelligence from "@/app/src/components/page/MedicineIntelligence";
import TrustedBrands from "@/app/src/components/page/TrustedBrands";
import type { Metadata } from "next";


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
