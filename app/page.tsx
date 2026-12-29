import Hero from "./src/components/page/Hero";
import Features from "./src/components/page/Features";
import MedicineIntelligence from "./src/components/page/MedicineIntelligence";
import TrustedBrands from "./src/components/page/TrustedBrands";
import Pricing from "./src/components/page/Pricing";
import CTA from "./src/components/page/CTA";

export default function Home() {
  return (
    <main>
      <Hero />
      <Features />
      <MedicineIntelligence />
      <TrustedBrands />
      <Pricing />
      <CTA />
    </main>
  );
}
