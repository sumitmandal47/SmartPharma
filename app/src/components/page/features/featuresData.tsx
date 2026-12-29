import {
  BarChart3,
  Building2,
  CalendarClock,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FlaskConical,
  KeyRound,
  Lock,
  MapPin,
  Package,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

export type FeatureCategory = "all" | "organization" | "sales-stock" | "medicine-network" | "controls";

export interface FeatureDetail {
  id: string;
  category: Exclude<FeatureCategory, "all">;
  badge?: string;
  title: string;
  summary: string;
  icon: LucideIcon;
  benefits: readonly string[];
  visual: React.ReactNode;
}

export const FEATURE_CATEGORIES: { id: FeatureCategory; label: string }[] = [
  { id: "all", label: "All 15 Modules" },
  { id: "organization", label: "Organization" },
  { id: "sales-stock", label: "Sales & Inventory" },
  { id: "medicine-network", label: "Medicine & Network" },
  { id: "controls", label: "GST, Reports & Security" },
];

export const FEATURE_LIST: FeatureDetail[] = [
  {
    id: "multi-company",
    category: "organization",
    title: "Multi-Company Management",
    summary:
      "Create and administer multiple legal pharma entities under one owner login with complete separation of GSTIN, invoice series, inventory, and financial ledgers.",
    icon: Building2,
    benefits: [
      "Strict data isolation between retail and wholesale entities",
      "Independent invoice numbering, tax settings & fiscal years",
      "Instant company switching without logging out",
    ],
    visual: (
      <div className="space-y-2.5">
        {[
          { name: "Apex Care Retail Pvt Ltd", meta: "GST · 3 Branches", active: true },
          { name: "Apex Pharma Distribution LLP", meta: "GST · 2 Depots", active: false },
          { name: "CarePlus Wellness Store", meta: "GST · 1 Outlet", active: false },
        ].map((c) => (
          <div
            key={c.name}
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-[13px] ${
              c.active
                ? "border-[#1565D8] bg-[#EEF5FF] font-bold text-[#0A2453]"
                : "border-[#DCE8F8] bg-white text-[#455A79]"
            }`}
          >
            <div>
              <p className="font-bold text-[#0A2453]">{c.name}</p>
              <p className="text-[11.5px] text-[#526582]">{c.meta}</p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${c.active ? "bg-[#1565D8] text-white" : "bg-[#E7F1FD] text-[#1565D8]"}`}>
              {c.active ? "Active" : "Isolated"}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "multi-branch",
    category: "organization",
    title: "Multi-Branch Management",
    summary:
      "Connect retail outlets, hospital counters, and warehouses from a centralized dashboard with live inter-branch stock transfers and performance tracking.",
    icon: Store,
    benefits: [
      "Manage unlimited branches across locations",
      "Track internal stock transfers with full approval trail",
      "Compare daily sales and stock velocity branch by branch",
    ],
    visual: (
      <div className="grid grid-cols-2 gap-3">
        {[
          { branch: "Station Road", status: "Synced", stock: "94% stocked" },
          { branch: "Hospital Gate", status: "Synced", stock: "88% stocked" },
          { branch: "Central Depot", status: "Bulk Hub", stock: "12K units" },
          { branch: "Ring Road", status: "Synced", stock: "76% stocked" },
        ].map((b) => (
          <div key={b.branch} className="rounded-xl border border-[#DCE8F8] bg-white p-3.5">
            <p className="text-[13px] font-extrabold text-[#0A2453]">{b.branch}</p>
            <p className="mt-1 text-[11px] font-bold text-[#13A65E]">● {b.status}</p>
            <p className="mt-0.5 text-[11px] text-[#526582]">{b.stock}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "retail-sales",
    category: "sales-stock",
    title: "Retail Sales & Billing",
    summary:
      "Built for peak-hour pharmacy counters with rapid medicine search, loose/strip quantity billing, instant MRP/GST calculation, and digital receipt options.",
    icon: ShoppingCart,
    benefits: [
      "Keyboard-friendly POS billing with instant item lookup",
      "Automatic GST, discount & batch selection per line item",
      "Cash, card, UPI & credit split payment support",
    ],
    visual: (
      <div className="rounded-xl border border-[#DCE8F8] bg-white p-4 font-sans text-[12.5px]">
        <div className="flex justify-between border-b border-[#E7F0FA] pb-2 font-bold text-[#0A2453]">
          <span>Invoice #RT-2048</span>
          <span className="text-[#13A65E]">Paid · UPI</span>
        </div>
        <div className="mt-2.5 space-y-2 text-[#455A79]">
          <div className="flex justify-between"><span>Paracetamol 500mg (B24)</span><span className="font-semibold text-[#0A2453]">2 Strips</span></div>
          <div className="flex justify-between"><span>Pantoprazole 40mg (P19)</span><span className="font-semibold text-[#0A2453]">1 Strip</span></div>
          <div className="flex justify-between border-t border-[#E7F0FA] pt-2 font-extrabold text-[#0A2453]"><span>GST Included</span><span>Instant Print / PDF</span></div>
        </div>
      </div>
    ),
  },
  {
    id: "wholesale-sales",
    category: "sales-stock",
    title: "Wholesale Sales & Distribution",
    summary:
      "Handle bulk orders, custom rate slabs, free-quantity schemes, party credit limits, and dispatch challans tailored for stockists and wholesale dealers.",
    icon: Truck,
    benefits: [
      "Party-wise price lists, trade discounts & free schemes",
      "Real-time credit limit checks before order dispatch",
      "Seamless challan-to-invoice & sales return handling",
    ],
    visual: (
      <div className="overflow-hidden rounded-xl border border-[#DCE8F8] bg-white text-[12px]">
        <div className="grid grid-cols-3 bg-[#0A2453] px-3.5 py-2 font-bold text-white">
          <span>Party</span>
          <span>Order</span>
          <span className="text-right">Status</span>
        </div>
        {[
          { p: "Metro Medicos", o: "120 Boxes · +10 Free", s: "Dispatched" },
          { p: "City Care Rx", o: "65 Boxes · Slab B", s: "Billed" },
          { p: "CareLine Depot", o: "240 Boxes · Bulk", s: "Pending" },
        ].map((r) => (
          <div key={r.p} className="grid grid-cols-3 items-center border-t border-[#EEF3FA] px-3.5 py-2.5 text-[#304769]">
            <span className="font-bold text-[#0A2453]">{r.p}</span>
            <span>{r.o}</span>
            <span className="text-right font-bold text-[#1565D8]">{r.s}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "inventory",
    category: "sales-stock",
    title: "Inventory Management",
    summary:
      "Gain real-time visibility into stock on hand across racks, shelves, and warehouses with smart reorder levels and slow-moving item flags.",
    icon: Package,
    benefits: [
      "Live quantity tracking by unit, strip, box & pack size",
      "Configurable minimum/maximum stock reorder alerts",
      "Instant valuation and dead-stock summaries",
    ],
    visual: (
      <div className="space-y-3 rounded-xl border border-[#DCE8F8] bg-white p-4">
        {[
          { name: "Fast-Moving SKUs", pct: 86, color: "bg-[#13A65E]", note: "Healthy" },
          { name: "Reorder Watchlist", pct: 34, color: "bg-[#F59E0B]", note: "Low Stock" },
          { name: "Dead Stock Ratio", pct: 12, color: "bg-[#1565D8]", note: "Controlled" },
        ].map((bar) => (
          <div key={bar.name}>
            <div className="flex justify-between text-[12px] font-bold text-[#0A2453]">
              <span>{bar.name}</span>
              <span className="text-[#526582]">{bar.note}</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-[#EAF1FB]">
              <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${bar.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "batch-expiry",
    category: "sales-stock",
    title: "Batch and Expiry Management",
    summary:
      "Track every single batch number, manufacturing date, and expiry window so near-expiry medicines are flagged early for return or clearance.",
    icon: CalendarClock,
    benefits: [
      "FEFO (First Expired, First Out) prompt during billing",
      "30 / 60 / 90-day expiry warning buckets",
      "Easy supplier return notes for expiring batches",
    ],
    visual: (
      <div className="space-y-2">
        {[
          { batch: "BATCH-A91 · Azithromycin", exp: "Exp in 22 days", tone: "bg-[#FEECEC] text-[#B42323]" },
          { batch: "BATCH-C42 · Pantoprazole", exp: "Exp in 54 days", tone: "bg-[#FEF6E6] text-[#B45309]" },
          { batch: "BATCH-K18 · Paracetamol", exp: "Exp in 14 months", tone: "bg-[#E6F9EE] text-[#0F5F35]" },
        ].map((item) => (
          <div key={item.batch} className="flex items-center justify-between rounded-xl border border-[#DCE8F8] bg-white px-3.5 py-2.5 text-[12px]">
            <span className="font-bold text-[#0A2453]">{item.batch}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${item.tone}`}>{item.exp}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "medicine-database",
    category: "medicine-network",
    badge: "86K+ SKUs",
    title: "Medicine Database",
    summary:
      "Search a structured pharmaceutical catalog covering brand names, pack types, manufacturers, therapeutic categories, and HSN codes.",
    icon: Database,
    benefits: [
      "Fast autocomplete search by brand, molecule or maker",
      "Pre-structured pack sizes, dosage forms & HSN mapping",
      "Reduces manual product-entry errors during setup",
    ],
    visual: (
      <div className="rounded-xl border border-[#DCE8F8] bg-white p-4 text-[12.5px]">
        <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#1565D8]">Sample Record</p>
        <p className="mt-1 text-[15px] font-extrabold text-[#0A2453]">Azithromycin 500mg Tablet</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-[#455A79]">
          <div className="rounded-lg bg-[#F5F9FF] p-2"><span className="block text-[10px] text-[#526582]">Category</span><span className="font-bold text-[#0A2453]">Antibiotic</span></div>
          <div className="rounded-lg bg-[#F5F9FF] p-2"><span className="block text-[10px] text-[#526582]">Pack Type</span><span className="font-bold text-[#0A2453]">Strip / Box</span></div>
        </div>
      </div>
    ),
  },
  {
    id: "composition",
    category: "medicine-network",
    badge: "Our USP",
    title: "Medicine Composition Information",
    summary:
      "Inspect exact active salt compositions and immediately surface equivalent alternative brands so patients receive timely prescriptions without lost sales.",
    icon: FlaskConical,
    benefits: [
      "Complete salt-molecule breakdown for every medicine",
      "Side-by-side alternative suggestions in one click",
      "Supports informed pharmacist recommendations",
    ],
    visual: (
      <div className="rounded-xl border border-[#CFE2FA] bg-gradient-to-br from-[#F4F9FF] to-white p-4 text-[12.5px]">
        <p className="font-bold text-[#0A2453]">Active Salt Formula</p>
        <p className="mt-1 rounded-lg bg-[#E7F1FD] px-3 py-1.5 font-semibold text-[#0F49A3]">
          Paracetamol 500mg IP
        </p>
        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.05em] text-[#526582]">Equivalent Alternatives</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {["Crocin", "Calpol", "Dolo 650"].map((alt) => (
            <span key={alt} className="rounded-full bg-white px-3 py-1 text-[11.5px] font-bold text-[#1565D8] ring-1 ring-[#CFE2FA]">
              {alt}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "stockist-discovery",
    category: "medicine-network",
    badge: "Our USP",
    title: "Stockist and Dealer Discovery",
    summary:
      "Locate nearby authorized stockists, wholesale dealers, and medical suppliers directly inside the software to replenish urgent medicines faster.",
    icon: MapPin,
    benefits: [
      "Filter nearby partners by type and distance",
      "View hours, contact numbers & stock indicators",
      "Turn stockouts into fast local replenishment",
    ],
    visual: (
      <div className="space-y-2">
        {[
          { n: "Surya Pharma Agency", d: "0.9 km", t: "Stockist" },
          { n: "Metro Pharma Distributors", d: "1.8 km", t: "Wholesale" },
          { n: "Sharma Medical Store", d: "2.5 km", t: "Retail & Wholesale" },
        ].map((s) => (
          <div key={s.n} className="flex items-center justify-between rounded-xl border border-[#DCE8F8] bg-white px-3.5 py-2.5 text-[12.5px]">
            <div className="flex items-center gap-2">
              <MapPin size={15} className="text-[#1565D8]" />
              <div>
                <p className="font-bold text-[#0A2453]">{s.n}</p>
                <p className="text-[11px] text-[#526582]">{s.t}</p>
              </div>
            </div>
            <span className="font-bold text-[#13A65E]">{s.d}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "purchase-supplier",
    category: "sales-stock",
    title: "Purchase and Supplier Management",
    summary:
      "Standardize purchase orders, inward stock entry, supplier bills, payment dues, and debit notes from a clean end-to-end procurement console.",
    icon: FileSpreadsheet,
    benefits: [
      "Track PO creation, inward verification & supplier billing",
      "Maintain clear supplier ledgers and due schedules",
      "Log purchase returns and free-scheme adjustments",
    ],
    visual: (
      <div className="flex flex-col gap-2 rounded-xl border border-[#DCE8F8] bg-white p-4 text-[12.5px]">
        {["1. Raise Purchase Order", "2. Verify Batch & Expiry Inward", "3. Reconcile Supplier Bill & Due"].map((st, idx) => (
          <div key={st} className="flex items-center gap-2.5 rounded-lg bg-[#F5F9FF] px-3 py-2 font-semibold text-[#0A2453]">
            <CheckCircle2 size={15} className={idx === 2 ? "text-[#1565D8]" : "text-[#13A65E]"} />
            {st}
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "customer-management",
    category: "sales-stock",
    title: "Customer Management",
    summary:
      "Build lasting loyalty with organized patient/party profiles, purchase history, credit balances, and refill reminders for chronic medications.",
    icon: Users,
    benefits: [
      "Complete billing and prescription history per customer",
      "Easy outstanding tracking for regular credit accounts",
      "Quick lookup during repeat counter visits",
    ],
    visual: (
      <div className="rounded-xl border border-[#DCE8F8] bg-white p-4 text-[12.5px]">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF5FF] font-extrabold text-[#1565D8]">CM</span>
          <div>
            <p className="font-extrabold text-[#0A2453]">Regular Patient Profile</p>
            <p className="text-[11px] text-[#526582]">Repeat History · Refill Ready</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <span className="rounded-full bg-[#E6F9EE] px-2.5 py-1 text-[11px] font-bold text-[#0F5F35]">On-Time Account</span>
          <span className="rounded-full bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-bold text-[#1565D8]">Auto History</span>
        </div>
      </div>
    ),
  },
  {
    id: "gst-invoicing",
    category: "controls",
    title: "GST and Invoice Management",
    summary:
      "Generate accurate, compliant GST invoices with CGST/SGST/IGST splits, HSN summaries, credit/debit notes, and clean exportable tax registers.",
    icon: ReceiptText,
    benefits: [
      "Automated intra-state & inter-state tax breakup",
      "HSN-wise GST summary ready for filing workflows",
      "Customizable thermal & A4 PDF invoice layouts",
    ],
    visual: (
      <div className="rounded-xl border border-[#DCE8F8] bg-white p-4 text-[12.5px]">
        <div className="flex justify-between font-bold text-[#0A2453]"><span>Taxable Value</span><span>Auto Calculated</span></div>
        <div className="mt-2 space-y-1.5 text-[#455A79]">
          <div className="flex justify-between"><span>CGST (6%)</span><span>Split Applied</span></div>
          <div className="flex justify-between"><span>SGST (6%)</span><span>Split Applied</span></div>
          <div className="flex justify-between border-t border-[#E7F0FA] pt-2 font-extrabold text-[#1565D8]"><span>HSN Register</span><span>Export Ready</span></div>
        </div>
      </div>
    ),
  },
  {
    id: "reports-analytics",
    category: "controls",
    title: "Reports and Analytics",
    summary:
      "Make confident purchasing and pricing decisions with instant profit-margin analysis, branch comparisons, fast/slow movers, and aging statements.",
    icon: BarChart3,
    benefits: [
      "Daily, weekly & monthly sales and margin dashboards",
      "Supplier aging, party outstanding & expiry risk views",
      "Exportable summaries for accountants and partners",
    ],
    visual: (
      <div className="rounded-xl border border-[#DCE8F8] bg-white p-4">
        <p className="text-[11.5px] font-bold text-[#526582]">Sales Trend Overview</p>
        <div className="mt-3 flex h-20 items-end gap-2">
          {[36, 52, 48, 70, 62, 84, 92].map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className="flex-1 rounded-t-md bg-gradient-to-t from-[#1565D8] to-[#60A5FA]"
            />
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "roles-permissions",
    category: "controls",
    title: "User Roles and Permissions",
    summary:
      "Control exactly who can bill, edit prices, view margins, issue refunds, or switch branches with granular role-based access controls.",
    icon: UserCheck,
    benefits: [
      "Predefined & custom roles for owners, managers, and staff",
      "Restrict sensitive reports, discounts & deletions",
      "Clear accountability across every transaction",
    ],
    visual: (
      <div className="overflow-hidden rounded-xl border border-[#DCE8F8] bg-white text-[12px]">
        {[
          { role: "Owner", perm: "All Companies · Full Control" },
          { role: "Branch Manager", perm: "Sales · Stock · Branch Reports" },
          { role: "POS Cashier", perm: "Billing & Medicine Search Only" },
        ].map((r) => (
          <div key={r.role} className="flex items-center justify-between border-b border-[#EEF3FA] px-3.5 py-2.5 last:border-b-0">
            <span className="font-bold text-[#0A2453]">{r.role}</span>
            <span className="text-[#526582]">{r.perm}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "data-security",
    category: "controls",
    title: "Data Security",
    summary:
      "Protect your business records with encrypted transport, strict tenant isolation across companies, authenticated sessions, and automated cloud backups.",
    icon: Lock,
    benefits: [
      "HTTPS/TLS encryption protecting data in transit",
      "Strict company-level separation preventing cross-access",
      "Automated cloud backups for peace of mind",
    ],
    visual: (
      <div className="grid grid-cols-3 gap-2.5 text-center">
        {[
          { icon: ShieldCheck, label: "Isolated Tenants" },
          { icon: KeyRound, label: "Role Access" },
          { icon: Lock, label: "Encrypted Cloud" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-xl border border-[#DCE8F8] bg-white p-3.5">
              <Icon size={20} className="mx-auto text-[#13A65E]" />
              <p className="mt-2 text-[11px] font-bold text-[#0A2453]">{item.label}</p>
            </div>
          );
        })}
      </div>
    ),
  },
];
