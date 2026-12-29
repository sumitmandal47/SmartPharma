import type { Metadata } from "next";
import AboutHero from "../src/components/page/about/AboutHero";
import OurStory from "../src/components/page/about/OurStory";
import WhyWeStarted from "../src/components/page/about/WhyWeStarted";
import TraditionalVsModern from "../src/components/page/about/TraditionalVsModern";
import MissionVision from "../src/components/page/about/MissionVision";
import CoreValues from "../src/components/page/about/CoreValues";
import DigitizationApproach from "../src/components/page/about/DigitizationApproach";
import WhoWeServe from "../src/components/page/about/WhoWeServe";
import FutureRoadmap from "../src/components/page/about/FutureRoadmap";
import AboutCta from "../src/components/page/about/AboutCta";

export const metadata: Metadata = {
  title: "About Us | Smart Pharma Network",
  description:
    "Discover the story, mission, vision, values, digitization approach, and roadmap behind Smart Pharma Network by Infozy SMS.",
};

export default function AboutPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <AboutHero />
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
