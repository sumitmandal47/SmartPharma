import type { Metadata } from "next";
import ContactForm from "../src/components/page/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Smart Pharma Network",
  description:
    "Get in touch with Smart Pharma Network for product demos, pricing inquiries, onboarding support, and multi-branch pharma software solutions.",
};

export default function ContactPage() {
  return <ContactForm />;
}
