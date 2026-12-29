import {
  BarChart3,
  Building2,
  Database,
  FileInput,
  MapPin,
  Package,
  ShoppingCart,
  Store,
  Truck,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

export interface WorkflowStage {
  num: string;
  id: string;
  phase: "Setup" | "Stock" | "Sales" | "Network" | "Insights";
  title: string;
  summary: string;
  icon: LucideIcon;
  steps: readonly string[];
  output: string;
}

export const WORKFLOW_STAGES: readonly WorkflowStage[] = [
  {
    num: "01", id: "registration", phase: "Setup", title: "Registration Process",
    summary: "Create your secure owner account in minutes and establish the primary admin credentials for your pharma organization.",
    icon: UserPlus, output: "Owner account ready",
    steps: ["Enter business contact details & verify account email", "Set primary owner credentials & security preferences", "Enter your fresh Smart Pharma cloud workspace"],
  },
  {
    num: "02", id: "company-setup", phase: "Setup", title: "Company Setup",
    summary: "Define one or multiple legal pharma companies with independent GSTIN, drug license records, invoice prefixes, and tax defaults.",
    icon: Building2, output: "Isolated company profile",
    steps: ["Add company name, GSTIN, drug license & address", "Configure retail or wholesale invoice numbering series", "Isolate financial ledgers automatically per company"],
  },
  {
    num: "03", id: "branch-config", phase: "Setup", title: "Branch Configuration",
    summary: "Create retail outlets, hospital counters, or central warehouses and assign staff roles tailored to each branch location.",
    icon: Store, output: "Branches synced live",
    steps: ["Map physical counters, depots & stockrooms", "Assign branch managers, cashiers & billing staff", "Enable thermal or A4 invoice print templates"],
  },
  {
    num: "04", id: "medicine-setup", phase: "Stock", title: "Medicine and Product Setup",
    summary: "Leverage the pre-structured medicine database with salt formulas, pack sizes, HSN codes, and GST rates instead of typing from scratch.",
    icon: Database, output: "Clean master catalog",
    steps: ["Search & select medicines from the indexed catalog", "Verify pack sizes, salt compositions & HSN tax mapping", "Add custom or regional wellness items if required"],
  },
  {
    num: "05", id: "inventory-setup", phase: "Stock", title: "Inventory Setup",
    summary: "Load opening stock with accurate batch numbers, manufacturing/expiry dates, purchase rates, MRP, and reorder alert levels.",
    icon: Package, output: "Batch-accurate stock",
    steps: ["Import or enter opening quantities per branch", "Tag every batch number, MRP & expiry date", "Set minimum stock thresholds for low-stock alerts"],
  },
  {
    num: "06", id: "purchase-workflow", phase: "Stock", title: "Purchase Workflow",
    summary: "Streamline supplier procurement from purchase order creation through batch verification, free schemes, and supplier ledger posting.",
    icon: FileInput, output: "Auto-updated stock & ledger",
    steps: ["Generate supplier purchase orders from reorder alerts", "Verify received quantities, batches & expiry windows", "Record supplier bills, GST input & payment dues"],
  },
  {
    num: "07", id: "retail-workflow", phase: "Sales", title: "Retail Sales Workflow",
    summary: "Deliver fast counter checkout with instant search, FEFO batch selection, salt-equivalent substitutes, and GST-compliant receipts.",
    icon: ShoppingCart, output: "Fast compliant checkout",
    steps: ["Look up medicine & verify active batch/expiry", "Suggest equivalent alternatives if a brand is short", "Collect Cash/UPI/Card & issue GST receipt instantly"],
  },
  {
    num: "08", id: "wholesale-workflow", phase: "Sales", title: "Wholesale Sales Workflow",
    summary: "Process bulk orders accurately with party-wise rate slabs, free-quantity schemes, credit limit checks, and dispatch challans.",
    icon: Truck, output: "Tracked B2B dispatch",
    steps: ["Select party & apply agreed rate slabs/schemes", "Validate party credit limit & aging balance", "Generate dispatch challan, GST invoice & ledger entry"],
  },
  {
    num: "09", id: "dealer-network", phase: "Network", title: "Dealer Network Workflow",
    summary: "Use nearby stockist and dealer discovery whenever a medicine runs short to source verified stock without delaying patients.",
    icon: MapPin, output: "Zero missed demand",
    steps: ["Open stockist lookup from the medicine detail view", "Check nearby authorized dealers, hours & contacts", "Replenish stock and log inward batch smoothly"],
  },
  {
    num: "10", id: "reports-monitoring", phase: "Insights", title: "Reports and Business Monitoring",
    summary: "Review live daily collections, profit margins, near-expiry exposure, party aging, and branch comparisons from any device.",
    icon: BarChart3, output: "Data-driven decisions",
    steps: ["Monitor counter totals & branch performance live", "Act on 30/60/90-day expiry & low-stock alerts", "Export clean GST & accounting summaries"],
  },
];

export const PHASE_COLORS: Record<WorkflowStage["phase"], string> = {
  Setup: "bg-[#E7F1FD] text-[#1565D8]",
  Stock: "bg-[#E6F9EE] text-[#0F5F35]",
  Sales: "bg-[#0A2453] text-white",
  Network: "bg-[#FEF6E6] text-[#9A5B06]",
  Insights: "bg-[#1565D8] text-white",
};
