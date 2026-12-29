import { Building2, Store, Zap, type LucideIcon } from "lucide-react";

export type BillingCycle = "monthly" | "yearly";

export interface PlanCard {
  id: "starter" | "professional" | "enterprise";
  name: string;
  tagline: string;
  icon: LucideIcon;
  monthlyIllustrative: string | null;
  yearlyIllustrative: string | null;
  yearlyNote?: string;
  badge?: string;
  featured?: boolean;
  ctaLabel: string;
  ctaHref: string;
  highlights: readonly string[];
}

export const PRICING_PLANS: readonly PlanCard[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For single medical stores moving to cloud billing and inventory.",
    icon: Store,
    monthlyIllustrative: "₹999",
    yearlyIllustrative: "₹799",
    yearlyNote: "Illustrative ~₹9,588/year",
    ctaLabel: "Request Starter Quote",
    ctaHref: "/contact",
    highlights: [
      "1 Company & 1 Branch",
      "Retail POS Billing & GST Invoices",
      "Medicine Database & Formula Lookup",
      "Batch & Expiry Alerts",
      "Standard Sales & Stock Reports",
      "Email Support",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    tagline: "For growing pharmacy chains & wholesale distributors.",
    icon: Zap,
    monthlyIllustrative: "₹2,499",
    yearlyIllustrative: "₹1,999",
    yearlyNote: "Illustrative ~₹23,988/year",
    badge: "Most Popular",
    featured: true,
    ctaLabel: "Request Demo & Quote",
    ctaHref: "/contact",
    highlights: [
      "Up to 3 Companies & 5 Branches",
      "Retail + Wholesale Sales Management",
      "Distributor Ledgers & Bulk Orders",
      "Nearby Stockist & Dealer Discovery",
      "Advanced Profit & Aging Analytics",
      "Role-Based Staff Permissions",
      "Priority Phone & WhatsApp Support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "For large multi-branch pharma groups & warehouse networks.",
    icon: Building2,
    monthlyIllustrative: null,
    yearlyIllustrative: null,
    ctaLabel: "Contact Sales",
    ctaHref: "/contact",
    highlights: [
      "Unlimited Companies & Branches",
      "Full Data Isolation & Multi-Warehouse ERP",
      "Custom Reports & Executive Dashboards",
      "API & Accounting Integration Options",
      "Dedicated Onboarding & Migration",
      "Priority SLA & Specialist Support",
    ],
  },
];

export const COMPARISON_GROUPS = [
  {
    group: "Organization & Scale",
    rows: [
      { label: "Companies Included", starter: "1", pro: "Up to 3", ent: "Unlimited" },
      { label: "Branches Included", starter: "1", pro: "Up to 5", ent: "Unlimited" },
      { label: "Data Isolation Per Company", starter: true, pro: true, ent: true },
      { label: "Inter-Branch Stock Transfer", starter: false, pro: true, ent: true },
    ],
  },
  {
    group: "Sales, Billing & Inventory",
    rows: [
      { label: "Retail POS & GST Invoices", starter: true, pro: true, ent: true },
      { label: "Wholesale Orders & Rate Slabs", starter: false, pro: true, ent: true },
      { label: "Batch & Expiry Alerts", starter: true, pro: true, ent: true },
      { label: "Purchase Orders & Supplier Ledger", starter: true, pro: true, ent: true },
    ],
  },
  {
    group: "Medicine Intelligence & Network",
    rows: [
      { label: "Medicine Database & Salt Info", starter: true, pro: true, ent: true },
      { label: "Alternative Medicine Finder", starter: true, pro: true, ent: true },
      { label: "Nearby Stockist Discovery", starter: false, pro: true, ent: true },
    ],
  },
  {
    group: "Security & Support",
    rows: [
      { label: "Role-Based Access Controls", starter: "Basic", pro: "Granular", ent: "Custom" },
      { label: "Automated Cloud Backups", starter: true, pro: true, ent: true },
      { label: "Support Channel", starter: "Email", pro: "Priority Desk", ent: "Dedicated SLA" },
    ],
  },
] as const;

export const PRICING_ADD_ONS = [
  { title: "Data Migration Pack", price: "Illustrative Custom Quote", desc: "Assisted cleanup and import of existing catalogs, batches, and opening ledgers." },
  { title: "SMS / WhatsApp Alerts", price: "Illustrative Usage-Based", desc: "Automated invoice links, payment reminders, and refill alerts for patients." },
  { title: "Custom API Connector", price: "Illustrative Custom Quote", desc: "Sync invoicing or financial summaries with external accounting software." },
  { title: "Extra Onboarding Session", price: "Illustrative Per Session", desc: "Additional live walkthroughs when bringing new branch staff onboard." },
] as const;

export const PRICING_FAQS = [
  {
    q: "Are the prices shown on this page final?",
    a: "No. All figures shown are illustrative preview amounts to help estimate subscription tiers. Final pricing is confirmed by our sales team based on your company count, branch count, and module requirements.",
  },
  {
    q: "Can we switch between monthly and yearly billing later?",
    a: "Yes. Businesses typically start monthly to validate workflows and upgrade to annual billing once branches are onboarded.",
  },
  {
    q: "Will we receive a GST-compliant subscription invoice?",
    a: "Yes. Final subscription invoices include applicable GST details for business accounting.",
  },
  {
    q: "What happens when we add more branches later?",
    a: "You can add additional branches as you expand without migrating data or opening a separate account.",
  },
] as const;
