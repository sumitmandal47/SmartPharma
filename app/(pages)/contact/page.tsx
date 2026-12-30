import ContactCta from "@/app/src/components/page/contact/ContactCta";
import ContactFormsSection from "@/app/src/components/page/contact/ContactFormsSection";
import ContactHero from "@/app/src/components/page/contact/ContactHero";
import GlobalPresence from "@/components/contact/GlobalPresence";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Smart Pharma Network",
  description:
    "Send a business inquiry, reach sales or technical support, and view business hours for Smart Pharma Network.",
};

export default function ContactPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <ContactHero   />
      <ContactFormsSection   />
      <GlobalPresence  />
      <ContactCta  />
    </main>
  );
}
