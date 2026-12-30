import type { Metadata } from "next";
import LegalDocumentLayout from "@/app/src/components/page/legal/LegalDocumentLayout";
import { TERMS_CONDITIONS_SECTIONS } from "@/app/src/components/page/legal/legalData";

export const metadata: Metadata = {
  title: "Terms & Conditions | Smart Pharma Network",
  description:
    "Read the Terms & Conditions governing access to Smart Pharma Network cloud software, subscriptions, billing, medicine intelligence disclaimers, and acceptable use.",
};

export default function TermsAndConditionsPage() {
  return (
    <LegalDocumentLayout
      badge="Terms of Service"
      title="Terms & Conditions"
      subtitle="The rules, subscription terms, responsibilities, and legal framework governing your use of Smart Pharma Network by INFOZY SMS & AI INTELLISOFT LLP."
      sections={TERMS_CONDITIONS_SECTIONS}
      siblingDoc={{
        label: "Privacy Policy",
        href: "/privacy-policy",
        description: "Data collection, security, and privacy rights.",
      }}
      icon="terms"
    />
  );
}
