import type { Metadata } from "next";
import LegalDocumentLayout from "@/app/src/components/page/legal/LegalDocumentLayout";
import { PRIVACY_POLICY_SECTIONS } from "@/app/src/components/page/legal/legalData";

export const metadata: Metadata = {
  title: "Privacy Policy | Smart Pharma Network",
  description:
    "Learn how Smart Pharma Network by INFOZY SMS & AI INTELLISOFT LLP collects, isolates, secures, and manages your pharmacy business and personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      badge="Privacy & Data Protection"
      title="Privacy Policy"
      subtitle="How INFOZY SMS & AI INTELLISOFT LLP collects, protects, isolates, and handles personal and business data across Smart Pharma Network."
      sections={PRIVACY_POLICY_SECTIONS}
      siblingDoc={{
        label: "Terms & Conditions",
        href: "/terms-and-conditions",
        description: "Platform usage, subscriptions, and legal terms.",
      }}
      icon="privacy"
    />
  );
}
