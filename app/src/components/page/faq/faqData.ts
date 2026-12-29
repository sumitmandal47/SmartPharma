export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqCategory {
  id: string;
  title: string;
  description: string;
  items: readonly FaqItem[];
}

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  {
    id: "general",
    title: "General Questions",
    description: "Basics about Smart Pharma Network and who it is built for.",
    items: [
      { q: "What is Smart Pharma Network?", a: "Smart Pharma Network by Infozy SMS is a cloud-based software platform designed to manage retail pharmacies, wholesale distribution, batch/expiry inventory, GST billing, and medicine intelligence from one place." },
      { q: "Do I need to install heavy desktop software?", a: "No. It runs cleanly in modern web browsers across desktops, laptops, and tablets with centralized cloud synchronization." },
      { q: "Who can use Smart Pharma Network?", a: "Independent medical stores, multi-branch pharmacy chains, wholesale distributors, stockists, and multi-company pharma groups." },
    ],
  },
  {
    id: "features",
    title: "Software Features Questions",
    description: "Details on medicine search, alternatives, batch tracking, and GST.",
    items: [
      { q: "How does Smart Medicine Search work?", a: "Search by brand name, active salt composition, or manufacturer to view formulation details, dosage info, category, and equivalent alternatives instantly." },
      { q: "Does the software track batch numbers and expiry dates?", a: "Yes. Every inward stock entry captures batch, MRP, and expiry so near-expiry medicines are flagged early and FEFO billing is supported." },
      { q: "Are GST invoices supported out of the box?", a: "Yes. Intra-state (CGST/SGST) and inter-state (IGST) tax calculations, HSN summaries, and credit/debit notes are built into billing workflows." },
    ],
  },
  {
    id: "retail",
    title: "Retail Business Questions",
    description: "POS billing speed, loose sales, and patient history.",
    items: [
      { q: "Can cashiers bill quickly during peak evening hours?", a: "Yes. The retail POS screen is designed for rapid item lookup, fast batch selection, and split payment capture (cash, card, UPI, or credit)." },
      { q: "Can I suggest alternatives when a prescribed brand is out of stock?", a: "Yes. Salt-composition intelligence surfaces equivalent substitutes directly inside your workflow so you can serve patients without losing sales." },
    ],
  },
  {
    id: "wholesale",
    title: "Wholesale Business Questions",
    description: "Bulk orders, trade schemes, and distributor ledgers.",
    items: [
      { q: "Does it support wholesale rate slabs and free-quantity schemes?", a: "Yes. You can configure party-specific discounts, trade rates, and free-quantity schemes for bulk order invoicing." },
      { q: "Can I manage credit limits and outstanding party balances?", a: "Yes. Distributor ledgers update automatically after every bill and receipt, with aging views to monitor overdue accounts." },
    ],
  },
  {
    id: "multi-company",
    title: "Multi-Company Questions",
    description: "Data isolation, branch transfers, and consolidated owner reporting.",
    items: [
      { q: "Can I run a retail company and a wholesale company under one login?", a: "Yes. Each company keeps its own isolated GSTIN, invoice series, stock, and ledgers while authorized owners switch seamlessly between them." },
      { q: "Can inventory be transferred between branches?", a: "Yes. Multi-branch plans support inter-branch stock transfers with full quantity and audit tracking." },
    ],
  },
  {
    id: "pricing",
    title: "Pricing and Subscription Questions",
    description: "Plans, illustrative estimates, and scaling options.",
    items: [
      { q: "Are the prices displayed on the Pricing page final?", a: "The figures on the Pricing page are illustrative preview estimates only. Official pricing is finalized with our team based on your companies, branches, and chosen modules." },
      { q: "Can we add more branches later without migrating data?", a: "Yes. Additional branches can be provisioned directly inside your existing workspace as your network grows." },
    ],
  },
  {
    id: "security",
    title: "Security Questions",
    description: "Isolation, role permissions, and backups.",
    items: [
      { q: "How is our company data kept separate from other businesses?", a: "Strict multi-company tenant isolation ensures each organization only accesses its own authorized inventory, billing, and financial records." },
      { q: "Can I restrict what cashiers or staff members can see?", a: "Yes. Role-based access controls let owners restrict profit reports, discount overrides, deletes, and branch switching per user." },
    ],
  },
  {
    id: "support",
    title: "Support Questions",
    description: "Onboarding, training, and ongoing technical assistance.",
    items: [
      { q: "Do you help import existing medicine stock during setup?", a: "Yes. Our onboarding team guides you through master data setup, opening stock import, and GST invoice configuration." },
      { q: "How do I reach technical support?", a: "Submit a request through our Contact page or email support@smartpharmanetwork.com during business hours (Mon–Sat, IST)." },
    ],
  },
];
