import AboutCta from "@/app/src/components/page/about/AboutCta";
import AboutHero from "@/app/src/components/page/about/AboutHero";
import CoreValues from "@/app/src/components/page/about/CoreValues";
import DigitizationApproach from "@/app/src/components/page/about/DigitizationApproach";
import FutureRoadmap from "@/app/src/components/page/about/FutureRoadmap";
import MissionVision from "@/app/src/components/page/about/MissionVision";
import OurStory from "@/app/src/components/page/about/OurStory";
import TraditionalVsModern from "@/app/src/components/page/about/TraditionalVsModern";
import WhoWeServe from "@/app/src/components/page/about/WhoWeServe";
import WhyWeStarted from "@/app/src/components/page/about/WhyWeStarted";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Smart Pharma Network",
  description:
    "Discover the story, mission, vision, values, digitization approach, and roadmap behind Smart Pharma Network by Infozy SMS.",
};

export default function AboutPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <AboutHero/>
      <OurStory />
      <WhyWeStarted />
      <TraditionalVsModern />
      <MissionVision />
      <CoreValues />
      <DigitizationApproach />
      <WhoWeServe />
      <FutureRoadmap />
      <AboutCta />
    </main>
  );
}
