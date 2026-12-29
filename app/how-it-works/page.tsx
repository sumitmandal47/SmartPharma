import type { Metadata } from "next";
import HowItWorksHero from "../src/components/page/how-it-works/HowItWorksHero";
import WorkflowTimeline from "../src/components/page/how-it-works/WorkflowTimeline";
import WorkflowArchitecture from "../src/components/page/how-it-works/WorkflowArchitecture";
import HowItWorksCta from "../src/components/page/how-it-works/HowItWorksCta";

export const metadata: Metadata = {
  title: "How It Works | Smart Pharma Network",
  description:
    "Walk through the complete 10-stage workflow from registration, company and branch setup, inventory and purchases to retail, wholesale, dealer discovery, and reporting.",
};

export default function HowItWorksPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <HowItWorksHero />
      <WorkflowTimeline />
      <WorkflowArchitecture />
      <HowItWorksCta />
    </main>
  );
}
