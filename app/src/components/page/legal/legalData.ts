export interface LegalSubSection {
  title: string;
  body?: readonly string[];
  bullets?: readonly string[];
}

export interface LegalSection {
  id: string;
  number: string;
  title: string;
  body?: readonly string[];
  bullets?: readonly string[];
  subSections?: readonly LegalSubSection[];
  callout?: {
    tone: "info" | "warning";
    title: string;
    text: string;
  };
}

export const LEGAL_ENTITY = {
  brandName: "Smart Pharma Network",
  companyName: "INFOZY SMS & AI INTELLISOFT LLP",
  shortCompanyName: "Infozy SMS",
  supportEmail: "support@Infozysms.com",
  businessHours: "Monday – Saturday, IST",
  registeredOffice:
    "107 Bholaram Ustad Marg, Bhanwar Kuwa, Indore – 452001 (M.P.), India",
  operatorOffice:
    "307, Royal Palms, Aarey Milk Colony, Goregaon, Mumbai – 400065 (Maharashtra), India",
  effectiveDate: "December 30, 2026",
  lastUpdated: "December 30, 2026",
} as const;

export const PRIVACY_POLICY_SECTIONS: readonly LegalSection[] = [
  {
    id: "introduction",
    number: "01",
    title: "Introduction & Scope",
    body: [
      `This Privacy Policy explains how ${LEGAL_ENTITY.companyName} ("we", "us", or "our") collects, uses, stores, protects, and shares information when you visit our website or use the ${LEGAL_ENTITY.brandName} cloud software platform, including its retail POS billing, wholesale distribution, inventory management, multi-branch ERP, and medicine intelligence features (collectively, the "Services").`,
      `By accessing our website or creating a workspace on ${LEGAL_ENTITY.brandName}, you acknowledge that you have read and understood this Privacy Policy. This Policy applies alongside our Terms & Conditions and aligns with applicable Indian data protection laws, including the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023 (where applicable).`,
    ],
  },
  {
    id: "information-we-collect",
    number: "02",
    title: "Information We Collect",
    body: [
      "Depending on how you interact with Smart Pharma Network, we may collect the following categories of information:",
    ],
    subSections: [
      {
        title: "Account & Contact Information",
        bullets: [
          "Full name, business email address, phone number, and pharmacy or company name submitted through inquiry forms, demo requests, or account registration.",
          "Role assignments, login credentials (stored securely in hashed/protected form), and branch/company access permissions configured by your workspace administrator.",
        ],
      },
      {
        title: "Business & Operational Data",
        bullets: [
          "Organization records such as GSTIN, business addresses, invoice series, and branch configurations.",
          "Inventory, purchase, batch, MRP, expiry, supplier, wholesale party, distributor ledger, sales, and GST billing records entered into your workspace.",
          "Customer or patient billing details entered by your pharmacy staff during invoicing (for which your organization acts as the primary data fiduciary/controller).",
        ],
      },
      {
        title: "Technical & Usage Information",
        bullets: [
          "Browser type, device type, operating system, IP address, referring pages, and basic session logs generated for security, troubleshooting, and service reliability.",
          "Subscription preferences such as selected plan duration, user seat counts, and preferred display currency on pricing pages.",
        ],
      },
    ],
  },
  {
    id: "how-we-use-information",
    number: "03",
    title: "How We Use Information",
    body: ["We use the information we collect strictly for legitimate business and operational purposes, including to:"],
    bullets: [
      "Provide, operate, maintain, and improve the Smart Pharma Network platform and its core retail, wholesale, ERP, and medicine intelligence features.",
      "Authenticate users, enforce role-based access permissions, and maintain multi-company tenant data isolation.",
      "Respond to business inquiries, product demo requests, onboarding questions, and technical support requests.",
      "Process subscription administration, invoicing, GST documentation, and renewal communications.",
      "Monitor system performance, prevent unauthorized access, detect fraud or abuse, and troubleshoot technical issues.",
      "Comply with applicable statutory, tax, regulatory, or lawful government requests.",
    ],
  },
  {
    id: "tenant-isolation-security",
    number: "04",
    title: "Multi-Company Isolation & Data Security",
    body: [
      "We implement reasonable administrative, technical, and organizational safeguards designed to protect your business data against unauthorized access, alteration, disclosure, or accidental loss.",
    ],
    bullets: [
      "Strict Multi-Company Tenant Isolation: Each registered organization maintains separated GSTINs, invoice series, inventory, ledgers, and authorized user access so one business cannot view another business's records.",
      "Role-Based Access Controls: Workspace owners can limit staff access to sensitive views such as profit reports, discount overrides, deletions, and branch switching.",
      "Encrypted Transit: Platform access uses HTTPS/TLS encryption in transit across desktop, laptop, and tablet browsers.",
      "Automated Backups: Periodic automated backups are maintained to support continuity and recovery from unexpected technical incidents.",
    ],
    callout: {
      tone: "info",
      title: "Shared Security Responsibility",
      text: "Please note that no internet-based platform can guarantee 100% immunity from every security threat. Workspace administrators are responsible for maintaining strong passwords, revoking access promptly for departing staff, and securing local devices used at pharmacy counters.",
    },
  },
  {
    id: "data-sharing",
    number: "05",
    title: "How We Share Information",
    body: [
      "We do not sell your personal information or your pharmacy's confidential business records to third-party advertisers or data brokers. We may share limited information only in the following circumstances:",
    ],
    bullets: [
      "Authorized Infrastructure & Service Providers: Hosting, cloud storage, backup, email delivery, or payment processing partners who process data strictly on our instructions under confidentiality obligations.",
      "Public Currency Conversion Lookup: When you choose a non-INR display currency (USD, GBP, or AED) on our pricing page, your browser may request live exchange rates from a public exchange-rate API. No pharmacy account or customer billing data is shared in that lookup.",
      "Legal & Regulatory Compliance: When required to comply with applicable law, court orders, government notifications, or to enforce our Terms & Conditions and protect the safety and rights of our users.",
      "Business Transfers: In connection with a merger, restructuring, acquisition, or transfer of assets, provided any successor entity commits to protecting data in a manner consistent with this Policy.",
    ],
  },
  {
    id: "cookies-storage",
    number: "06",
    title: "Cookies & Local Browser Storage",
    body: [
      "Our website and web application may use essential cookies or local browser storage to maintain active sessions, preserve interface preferences (such as currency display or navigation state), ensure security, and improve responsiveness.",
      "You can manage or block cookies through your browser settings. However, disabling essential cookies or storage may prevent certain features — such as signing in to your workspace or keeping session preferences — from functioning properly.",
    ],
  },
  {
    id: "retention-deletion",
    number: "07",
    title: "Data Retention & Deletion",
    body: [
      "We retain account, inquiry, and workspace data for as long as your subscription remains active or as necessary to deliver the Services, resolve disputes, enforce agreements, and satisfy statutory obligations (such as tax, accounting, and GST record-keeping requirements under Indian law).",
      "Upon termination of a subscription or upon receiving a verified deletion request from the authorized workspace owner, we will initiate deletion or anonymization of eligible data within a reasonable operational period, subject to backup rotation cycles and mandatory legal retention periods.",
    ],
  },
  {
    id: "customer-patient-data",
    number: "08",
    title: "End-Customer & Patient Billing Data",
    body: [
      "Smart Pharma Network is a B2B software platform built for pharmacies, medical stores, wholesalers, and stockists. When you store customer names, phone numbers, or invoice histories inside your workspace, your organization determines the purpose and legality of collecting that data.",
      "You are responsible for obtaining any notices or consents required by applicable healthcare, pharmacy, or privacy laws before entering personal or prescription-related information into the platform. We process such data solely on your behalf to provide the Services.",
    ],
  },
  {
    id: "your-rights",
    number: "09",
    title: "Your Privacy Rights",
    body: [
      "Subject to applicable law, individuals and authorized workspace administrators may request to:",
    ],
    bullets: [
      "Access or review personal information we hold about you.",
      "Correct or update inaccurate or incomplete account and contact details.",
      "Withdraw consent for optional communications (such as marketing or inquiry follow-ups).",
      "Request deletion of eligible personal data where we have no overriding legal obligation to retain it.",
    ],
  },
  {
    id: "children-privacy",
    number: "10",
    title: "Children's Privacy",
    body: [
      "Our Services are intended exclusively for adult business users, pharmacy owners, authorized staff, and corporate representatives. We do not knowingly collect personal information from individuals under 18 years of age.",
    ],
  },
  {
    id: "policy-updates",
    number: "11",
    title: "Changes to This Privacy Policy",
    body: [
      "We may update this Privacy Policy periodically to reflect new platform capabilities, legal requirements, or operational practices. Any changes will be posted on this page with an updated \"Last Updated\" date. Continued use of the Services after changes become effective indicates your acknowledgement of the revised Policy.",
    ],
  },
  {
    id: "contact-privacy",
    number: "12",
    title: "Contact & Grievance Redressal",
    body: [
      `If you have questions, privacy requests, or grievances regarding how ${LEGAL_ENTITY.companyName} handles personal data on ${LEGAL_ENTITY.brandName}, please contact us using the official support channels listed below. We aim to acknowledge and respond to requests within a reasonable timeframe during business hours (${LEGAL_ENTITY.businessHours}).`,
    ],
  },
];

export const TERMS_CONDITIONS_SECTIONS: readonly LegalSection[] = [
  {
    id: "acceptance",
    number: "01",
    title: "Acceptance of Terms",
    body: [
      `These Terms & Conditions ("Terms") govern your access to and use of the ${LEGAL_ENTITY.brandName} website, cloud software, and related services provided by ${LEGAL_ENTITY.companyName} ("we", "us", or "our").`,
      "By accessing our website, submitting an inquiry, creating an account, or using the platform, you agree to be bound by these Terms and our Privacy Policy. If you are accepting these Terms on behalf of a pharmacy, distributor, company, or other legal entity, you confirm that you have the authority to bind that entity.",
    ],
  },
  {
    id: "eligibility-accounts",
    number: "02",
    title: "Eligibility & Account Responsibilities",
    body: [
      "To use Smart Pharma Network for commercial operations, you must be at least 18 years old and legally authorized to operate or act on behalf of a legitimate business.",
    ],
    bullets: [
      "You agree to provide accurate, complete, and up-to-date registration, contact, and tax details (such as GSTIN and branch addresses).",
      "You are responsible for safeguarding login credentials and configuring appropriate role-based permissions for cashiers, staff, and managers.",
      "You are responsible for all activities conducted under your workspace accounts and must notify us promptly if you suspect unauthorized access.",
      "Sharing a single user credential across multiple unauthorized individuals to circumvent licensed user seat limits is not permitted.",
    ],
  },
  {
    id: "platform-license",
    number: "03",
    title: "License & Scope of Services",
    body: [
      "Subject to your active subscription and compliance with these Terms, we grant you a limited, non-exclusive, non-transferable, revocable right to access and use Smart Pharma Network through supported web browsers solely for your internal pharmaceutical retail, wholesale, inventory, and multi-branch business operations.",
      "All features included in your subscribed plan — including retail POS billing, wholesale sales, purchase and batch/expiry management, GST invoicing, ledgers, reporting, medicine database lookup, and stockist discovery — are provided on a cloud Software-as-a-Service (SaaS) basis.",
    ],
  },
  {
    id: "subscriptions-pricing",
    number: "04",
    title: "Subscriptions, Pricing & Taxes",
    bullets: [
      "Plan Structure: The Smart Pharma Ultimate Plan is offered in flexible durations (including 3 Months, 6 Months, and 1 Year / 12 Months) and includes up to 3 user accounts at no additional seat charge.",
      "Additional Users: User accounts beyond the 3 included seats are billed at the applicable per-user monthly rate (currently ₹500 per additional user per month, multiplied by the selected subscription duration) as displayed on the Pricing page or official quotation.",
      "Currency & Estimates: INR is the official base currency. Any USD, GBP, or AED amounts shown on our website using live exchange rates are provided for convenience and indicative comparison only. Official billing amounts and applicable GST are confirmed prior to payment on your official quotation or tax invoice.",
      "Price Revisions: We reserve the right to update plan pricing or feature packages prospectively. Active prepaid subscription terms will continue at the rate agreed at the time of purchase until renewal.",
      "Renewals & Non-Payment: Failure to renew or settle overdue subscription invoices may result in temporary restriction or suspension of workspace access until payment is cleared.",
    ],
  },
  {
    id: "cancellations-refunds",
    number: "05",
    title: "Cancellations & Refund Policy",
    body: [
      "Subscription cancellation requests may be submitted in writing to our support email before your next renewal date to stop future billing.",
      "Because Smart Pharma Network is provisioned as a digital SaaS workspace with onboarding and infrastructure resources allocated immediately upon activation, fees paid for an active subscription term are generally non-refundable and non-transferable except where expressly stated in a written order form, required by applicable law, or approved in cases of verified duplicate billing.",
    ],
  },
  {
    id: "medicine-intelligence-disclaimer",
    number: "06",
    title: "Medicine Intelligence & Regulatory Compliance",
    body: [
      "The medicine database, active salt composition lookup, formulation details, HSN mapping, and alternative medicine suggestions are provided solely as operational reference tools to assist licensed pharmaceutical businesses.",
    ],
    callout: {
      tone: "warning",
      title: "Not Medical Advice or Prescribing Authority",
      text: "Smart Pharma Network does not provide medical advice, clinical diagnosis, or automated prescription approval. Any decision to dispense, substitute, price, or sell a medicine must be verified by a qualified, licensed pharmacist in strict compliance with applicable drug laws, prescription rules, and manufacturer labeling.",
    },
    bullets: [
      "You remain solely responsible for verifying batch numbers, expiry dates, MRPs, GST tax slabs, HSN codes, and statutory records required for your business.",
      "Your organization is responsible for holding and maintaining all valid drug licenses, GST registrations, and trade permits required in your operating jurisdiction.",
    ],
  },
  {
    id: "acceptable-use",
    number: "07",
    title: "Acceptable Use Restrictions",
    body: ["You agree not to use the Services to:"],
    bullets: [
      "Conduct any unlawful, fraudulent, or unlicensed pharmaceutical, billing, or tax evasion activity.",
      "Copy, modify, reverse engineer, decompile, scrape, resell, sublicense, or attempt to extract the source code or proprietary databases of Smart Pharma Network.",
      "Upload malicious code, viruses, or automated traffic designed to disrupt, overload, or bypass platform security or tenant isolation controls.",
      "Misrepresent your identity, pharmacy license, company affiliation, or authorized stockist information.",
    ],
  },
  {
    id: "intellectual-property",
    number: "08",
    title: "Intellectual Property Rights",
    body: [
      `All software, interfaces, visual designs, workflows, trademarks, logos, medicine intelligence structuring, and documentation associated with ${LEGAL_ENTITY.brandName} are and remain the exclusive intellectual property of ${LEGAL_ENTITY.companyName} or its licensors.`,
      "You retain full ownership of all business records, invoices, inventory logs, and customer data you enter into your workspace. You grant us a limited license to host, process, back up, and display your data strictly as needed to operate and support the Services for you.",
    ],
  },
  {
    id: "availability-modifications",
    number: "09",
    title: "Availability, Maintenance & Updates",
    body: [
      "We strive to keep Smart Pharma Network reliable and accessible. However, temporary interruptions may occur due to scheduled maintenance, security updates, cloud infrastructure events, or internet connectivity outside our control.",
      "We may release updates, enhancements, or modifications to improve platform functionality, compliance readiness, or security without requiring separate amendment to these Terms.",
    ],
  },
  {
    id: "third-party-services",
    number: "10",
    title: "Third-Party Links & External APIs",
    body: [
      "Our website or Services may reference or interact with third-party services (such as map directions for office addresses or public exchange-rate services for indicative currency previews). We do not control or assume responsibility for the availability, accuracy, or privacy practices of external third-party websites or APIs.",
    ],
  },
  {
    id: "limitation-liability",
    number: "11",
    title: "Disclaimer of Warranties & Limitation of Liability",
    body: [
      "To the maximum extent permitted by applicable law, the Services are provided on an \"as is\" and \"as available\" basis without warranties of any kind, whether express, implied, or statutory, including implied warranties of merchantability, fitness for a particular purpose, or uninterrupted error-free operation.",
      `To the maximum extent permitted by law, ${LEGAL_ENTITY.companyName} and its partners, officers, employees, or affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages — including loss of profits, revenue, data, goodwill, regulatory fines, or business interruption — arising out of or related to your use of or inability to use the Services.`,
      "Where liability cannot be excluded by law, our total aggregate liability for any claim arising under these Terms shall not exceed the subscription fees actually paid by you to us for the Services during the three (3) months immediately preceding the event giving rise to the claim.",
    ],
  },
  {
    id: "indemnification",
    number: "12",
    title: "Indemnification",
    body: [
      `You agree to indemnify and hold harmless ${LEGAL_ENTITY.companyName}, its partners, employees, and affiliates from any claims, liabilities, damages, penalties, or reasonable legal expenses arising from your breach of these Terms, misuse of the platform, inaccuracy of data you submit, or violation of applicable pharmacy, tax, or privacy laws.`,
    ],
  },
  {
    id: "termination",
    number: "13",
    title: "Suspension & Termination",
    body: [
      "We may suspend or terminate access to your workspace if you materially breach these Terms, engage in unlawful activity, pose a security risk to the platform, or fail to pay applicable subscription fees after reasonable notice.",
      "Upon termination, your right to access the Services ends immediately. We recommend exporting your essential accounting, GST, and inventory reports prior to the end of your subscription period. Provisions relating to intellectual property, payment obligations, disclaimers, indemnification, limitation of liability, and governing law survive termination.",
    ],
  },
  {
    id: "governing-law",
    number: "14",
    title: "Governing Law & Jurisdiction",
    body: [
      `These Terms shall be governed by and construed in accordance with the laws of India. Any dispute arising out of or in connection with these Terms or the Services that cannot be resolved amicably shall be subject to the exclusive jurisdiction of the competent courts in Indore, Madhya Pradesh, India.`,
    ],
  },
  {
    id: "changes-contact",
    number: "15",
    title: "Updates & Contact Information",
    body: [
      "We may update these Terms periodically. Updated versions will be posted on this page with a revised \"Last Updated\" date. Continued use of the Services after updates take effect constitutes acceptance of the revised Terms.",
      "For any legal notices, billing clarifications, or questions about these Terms, please contact us using the official details provided below.",
    ],
  },
];
