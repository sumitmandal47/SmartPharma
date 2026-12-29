import type { Metadata } from "next";
import ContactHero from "../src/components/page/contact/ContactHero";
import ContactInfoCards from "../src/components/page/contact/ContactInfoCards";
import ContactFormsSection from "../src/components/page/contact/ContactFormsSection";
import SupportDesks from "../src/components/page/contact/SupportDesks";
import CoverageAndHours from "../src/components/page/contact/CoverageAndHours";
import GlobalPresence from "@/components/contact/GlobalPresence";
import ContactCta from "../src/components/page/contact/ContactCta";

export const metadata: Metadata = {
  title: "Contact Us | Smart Pharma Network",
  description:
    "Send a business inquiry, reach sales or technical support, and view business hours for Smart Pharma Network.",
};

export default function ContactPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <ContactHero />
      <ContactInfoCards />
      <ContactFormsSection />
      <SupportDesks />
      {/* <CoverageAndHours /> */}
      <GlobalPresence />
      <ContactCta />
    </main>
  );
}
