import {
  BarChart3,
  Building2,
  Cloud,
  CreditCard,
  Database,
  FileSpreadsheet,
  FlaskConical,
  LayoutDashboard,
  MapPin,
  PackageCheck,
  Printer,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import {
  convertAndFormatInrAmount,
  type CountryCurrencyOption,
  type ExchangeRateMap,
} from "./currencyService";

/* -------------------------------------------------------------------------- */
/* Exact Single Plan Configuration (INR Base Currency)                        */
/* -------------------------------------------------------------------------- */

export type DurationId = 3 | 6 | 12;

export const BASE_MONTHLY_RATE_INR = 2999;
export const INCLUDED_USERS = 5;
export const ADDITIONAL_USER_MONTHLY_INR = 500;
export const MIN_TOTAL_USERS = INCLUDED_USERS;
export const MAX_TOTAL_USERS = 50;
export const DEFAULT_DURATION_ID: DurationId = 12;

export interface SubscriptionDurationOption {
  duration: DurationId;
  label: string;
  shortLabel: string;
  periodSuffix: string;
  monthlyRate: number;
  totalPrice: number;
  savings: number;
  sublabel: string;
  badge?: string;
  bestValue?: boolean;
}

export const SUBSCRIPTION_DURATIONS: readonly SubscriptionDurationOption[] = [
  {
    duration: 3,
    label: "3 Months",
    shortLabel: "3 Mo",
    periodSuffix: "/ 3 months",
    monthlyRate: 2999,
    totalPrice: 8997,
    savings: 0,
    sublabel: "Standard quarterly billing",
  },
  {
    duration: 6,
    label: "6 Months",
    shortLabel: "6 Mo",
    periodSuffix: "/ 6 months",
    monthlyRate: 1799,
    totalPrice: 10794,
    savings: 7200,
    sublabel: "Save 40% vs. 3-month rate",
    badge: "Popular",
  },
  {
    duration: 12,
    label: "1 Year",
    shortLabel: "12 Mo",
    periodSuffix: "/ year",
    monthlyRate: 1499,
    totalPrice: 17988,
    savings: 18000,
    sublabel: "Maximum annual savings (50% off)",
    badge: "Best Value",
    bestValue: true,
  },
];

export const HERO_BENEFITS = [
  "All Essential Pharma Features Included",
  "Up to 5 Users Included",
  "Flexible Subscription Duration",
] as const;

/* -------------------------------------------------------------------------- */
/* Exact Calculation Functions                                                */
/* -------------------------------------------------------------------------- */

export interface UserPricingBreakdown {
  totalUsers: number;
  includedUsers: number;
  additionalUsers: number;
  extraMonthlyCost: number;
  extraSubscriptionCost: number;
  baseMonthlyRate: number;
  baseSubscriptionTotal: number;
  savingsInr: number;
  effectiveMonthlyTotal: number;
  totalPayableInr: number;
}

export function calculateSubscriptionBreakdown(
  option: SubscriptionDurationOption,
  requestedTotalUsers: number
): UserPricingBreakdown {
  const safeTotalUsers = Math.max(
    MIN_TOTAL_USERS,
    Math.min(MAX_TOTAL_USERS, Math.round(requestedTotalUsers))
  );
  const additionalUsers = Math.max(0, safeTotalUsers - INCLUDED_USERS);
  const extraMonthlyCost = additionalUsers * ADDITIONAL_USER_MONTHLY_INR;
  const extraSubscriptionCost = extraMonthlyCost * option.duration;
  const totalPayableInr = option.totalPrice + extraSubscriptionCost;
  const effectiveMonthlyTotal = option.monthlyRate + extraMonthlyCost;

  return {
    totalUsers: safeTotalUsers,
    includedUsers: INCLUDED_USERS,
    additionalUsers,
    extraMonthlyCost,
    extraSubscriptionCost,
    baseMonthlyRate: option.monthlyRate,
    baseSubscriptionTotal: option.totalPrice,
    savingsInr: option.savings,
    effectiveMonthlyTotal,
    totalPayableInr,
  };
}

export const ADDITIONAL_USER_EXAMPLES = [
  { totalUsers: 5, label: "5 Users" },
  { totalUsers: 6, label: "6 Users" },
  { totalUsers: 7, label: "7 Users" },
  { totalUsers: 8, label: "8 Users" },
  { totalUsers: 10, label: "10 Users" },
] as const;

export const QUICK_USER_PRESETS = [5, 6, 7, 8, 10, 15] as const;

export interface LocalizedDurationPricing {
  monthlyDisplay: string;
  totalDisplay: string;
  savingsDisplay: string;
  baselineDisplay: string;
  baseInrMonthly: number;
  baseInrTotal: number;
  baseInrSavings: number;
  baseInrBaseline: number;
  isConverted: boolean;
  isRateUnavailable: boolean;
  rateUsed: number | null;
}

export function getLocalizedDurationPricing(
  option: SubscriptionDurationOption,
  region: CountryCurrencyOption,
  rates: ExchangeRateMap | null
): LocalizedDurationPricing {
  const baseInrBaseline = BASE_MONTHLY_RATE_INR * option.duration;
  const monthlyConv = convertAndFormatInrAmount(
    option.monthlyRate,
    region,
    rates
  );
  const totalConv = convertAndFormatInrAmount(option.totalPrice, region, rates);
  const savingsConv = convertAndFormatInrAmount(option.savings, region, rates);
  const baselineConv = convertAndFormatInrAmount(
    baseInrBaseline,
    region,
    rates
  );

  return {
    monthlyDisplay: monthlyConv.formatted,
    totalDisplay: totalConv.formatted,
    savingsDisplay: savingsConv.formatted,
    baselineDisplay: baselineConv.formatted,
    baseInrMonthly: option.monthlyRate,
    baseInrTotal: option.totalPrice,
    baseInrSavings: option.savings,
    baseInrBaseline,
    isConverted: totalConv.isConverted,
    isRateUnavailable: !region.isBaseCurrency && totalConv.isFallbackInr,
    rateUsed: totalConv.rateUsed,
  };
}

/* -------------------------------------------------------------------------- */
/* Included Features (Two-Column Categories — Verified Product Scope)         */
/* -------------------------------------------------------------------------- */

export interface FeatureCategoryGroup {
  id: string;
  title: string;
  icon: LucideIcon;
  items: readonly string[];
}

export const ULTIMATE_FEATURE_GROUPS: readonly FeatureCategoryGroup[] = [
  {
    id: "organization",
    title: "Organization",
    icon: Building2,
    items: [
      "Multi-Company Management",
      "Multi-Branch Management",
      "Centralized Business Management",
      "User Roles & Permissions",
    ],
  },
  {
    id: "sales-inventory",
    title: "Sales & Inventory",
    icon: ShoppingCart,
    items: [
      "Retail POS Billing",
      "Wholesale Sales Management",
      "Purchase Management",
      "Inventory Management",
      "Batch Management",
      "Expiry Alerts",
      "Stock Transfers",
    ],
  },
  {
    id: "medicine-intelligence",
    title: "Medicine Intelligence",
    icon: FlaskConical,
    items: [
      "Medicine Database",
      "Medicine Composition & Formula Lookup",
      "Medicine Alternatives",
      "Stockist & Dealer Discovery",
    ],
  },
  {
    id: "business-management",
    title: "Business Management",
    icon: FileSpreadsheet,
    items: [
      "GST Invoices",
      "Customer Management",
      "Supplier Management",
      "Distributor Ledgers",
      "Outstanding Management",
      "Reports & Analytics",
      "Sales & Stock Reports",
    ],
  },
];

/* Flat list for the Everything Included comparison table */
export interface ComparisonFeatureRow {
  name: string;
  category: string;
}

export const EVERYTHING_INCLUDED_ROWS: readonly ComparisonFeatureRow[] =
  ULTIMATE_FEATURE_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      name: item,
      category: group.title,
    }))
  );

/* -------------------------------------------------------------------------- */
/* Integrations Included (Strictly Verified Built-In Capabilities Only)       */
/* -------------------------------------------------------------------------- */

export interface IntegrationItem {
  title: string;
  category: string;
  description: string;
  icon: LucideIcon;
}

export const INTEGRATIONS_INCLUDED: readonly IntegrationItem[] = [
  {
    title: "GST Billing & HSN Tax Exports",
    category: "Tax & Compliance",
    description:
      "Automated CGST, SGST, and IGST tax calculations with HSN-wise summary exports ready for accounting and filing workflows.",
    icon: FileSpreadsheet,
  },
  {
    title: "Thermal & A4 PDF Invoices",
    category: "Print & Digital Output",
    description:
      "Built-in invoice layouts for fast thermal counter receipts and clean A4 PDF tax invoices for wholesale orders.",
    icon: Printer,
  },
  {
    title: "Medicine & Salt Catalog (86K+ SKUs)",
    category: "Product Intelligence",
    description:
      "Integrated pharmaceutical database with brand names, active salt compositions, pack sizes, manufacturers, and HSN mapping.",
    icon: Database,
  },
  {
    title: "Stockist & Dealer Discovery Network",
    category: "Built-In Network",
    description:
      "In-app discovery of nearby stockists, wholesale dealers, and medical suppliers directly inside the platform.",
    icon: MapPin,
  },
  {
    title: "Multi-Mode Payment Recording",
    category: "POS Checkout",
    description:
      "Capture and reconcile cash, card, UPI, and customer credit payments directly inside daily retail counter closing.",
    icon: CreditCard,
  },
  {
    title: "Encrypted Cloud & Auto Backups",
    category: "Cloud Infrastructure",
    description:
      "HTTPS/TLS encrypted browser access across desktop, laptop, and tablet with strict company isolation and automated backups.",
    icon: Cloud,
  },
];

/* -------------------------------------------------------------------------- */
/* Business Benefits (4 Cards)                                                */
/* -------------------------------------------------------------------------- */

export interface BenefitCardItem {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const BUSINESS_BENEFITS: readonly BenefitCardItem[] = [
  {
    title: "Centralized Business Management",
    description:
      "Run multiple companies, retail outlets, and warehouses under one login with strict data isolation and owner-level visibility.",
    icon: LayoutDashboard,
  },
  {
    title: "Smarter Inventory Control",
    description:
      "Track every batch, MRP, and expiry window with near-expiry alerts, reorder tracking, and traceable inter-branch stock transfers.",
    icon: PackageCheck,
  },
  {
    title: "Faster Retail & Wholesale Operations",
    description:
      "Speed up peak-hour POS counter billing, GST invoices, salt-based alternative lookup, wholesale rate slabs, and party ledgers.",
    icon: TrendingUp,
  },
  {
    title: "Advanced Business Insights",
    description:
      "Monitor daily sales, stock movement, supplier payables, customer outstanding aging, and profit summaries from one dashboard.",
    icon: BarChart3,
  },
];

/* -------------------------------------------------------------------------- */
/* Pricing FAQs                                                               */
/* -------------------------------------------------------------------------- */

export const PRICING_FAQS = [
  {
    q: "What is included in the Smart Pharma Ultimate Plan?",
    a: "Every Smart Pharma Ultimate subscription includes all core platform modules — multi-company and multi-branch management, retail POS, wholesale sales, purchase & inventory management, batch/expiry alerts, medicine database with salt lookup and alternatives, stockist discovery, GST invoicing, ledgers, outstanding management, reports, and role-based permissions — with zero feature restrictions.",
  },
  {
    q: "How many users are included in my subscription?",
    a: "Every Ultimate Plan subscription includes up to 5 user accounts FREE regardless of whether you select 3 Months, 6 Months, or 1 Year. Additional users beyond 5 are priced at ₹500 per extra user per month, multiplied by your selected subscription duration.",
  },
  {
    q: "How is additional user pricing calculated?",
    a: "We use the formula: additionalUsers = Math.max(0, totalUsers − 5), extraMonthlyCost = additionalUsers × ₹500, and extraSubscriptionCost = extraMonthlyCost × selectedDuration. For example, 7 users means 2 extra users = ₹1,000/month extra (₹3,000 for 3 months, ₹6,000 for 6 months, or ₹12,000 for 1 year).",
  },
  {
    q: "What are the exact subscription prices and savings?",
    a: "3 Months is ₹2,999/month (₹8,997 total, ₹0 savings). 6 Months is ₹1,799/month (₹10,794 total, saving ₹7,200 compared to ₹2,999 × 6). 1 Year (12 Months) is ₹1,499/month (₹17,988 total, saving ₹18,000 compared to ₹2,999 × 12).",
  },
  {
    q: "How does international currency conversion work?",
    a: "INR is the official base currency. When you select USD, GBP, or AED, prices are converted using live exchange rates from a public exchange-rate API and formatted with Intl.NumberFormat. If live rates cannot be loaded, exact INR pricing is safely retained with a notice.",
  },
  {
    q: "Are there any hidden charges or unannounced integrations?",
    a: "No. Displayed subscription totals exclude applicable GST (clearly confirmed before checkout on your official invoice). Only built-in capabilities officially supported by Smart Pharma Network are listed under Integrations Included.",
  },
] as const;

export const TRUST_BADGES = [
  { label: "5 Users Included Free", icon: ShieldCheck },
  { label: "Zero Feature Restrictions", icon: PackageCheck },
  { label: "Live Currency Support", icon: Cloud },
] as const;
