import HowItWorksCta from "@/app/src/components/page/how-it-works/HowItWorksCta";
import HowItWorksHero from "@/app/src/components/page/how-it-works/HowItWorksHero";
import WorkflowArchitecture from "@/app/src/components/page/how-it-works/WorkflowArchitecture";
import WorkflowTimeline from "@/app/src/components/page/how-it-works/WorkflowTimeline";
import type { Metadata } from "next";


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
