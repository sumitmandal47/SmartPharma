import type { StaffRole } from "@/lib/auth/roles";

export const STAFF_PERMISSIONS = [
  "pos:billing",
  "medicine:search",
  "inventory:view",
  "inventory:manage",
  "sales:view",
  "sales:create",
  "customers:view",
  "customers:manage",
  "returns:view",
  "returns:manage",
  "notifications:view",
  "profile:view",
] as const;

export type StaffPermissionKey = (typeof STAFF_PERMISSIONS)[number];

export interface StaffPermissionMeta {
  key: StaffPermissionKey;
  label: string;
  description: string;
  module: string;
}

export const STAFF_PERMISSION_CATALOG: readonly StaffPermissionMeta[] = [
  {
    key: "pos:billing",
    label: "POS / Billing",
    description: "Create retail GST bills and generate customer invoices.",
    module: "POS / Billing",
  },
  {
    key: "medicine:search",
    label: "Medicine Search",
    description: "Search master medicine catalog, salts, and alternatives.",
    module: "Medicine Search",
  },
  {
    key: "inventory:view",
    label: "View Inventory",
    description:
      "View stock levels, batches, and expiry alerts for assigned branch.",
    module: "Inventory",
  },
  {
    key: "inventory:manage",
    label: "Manage Inventory",
    description: "Adjust stock counts and record incoming branch batches.",
    module: "Inventory",
  },
  {
    key: "sales:view",
    label: "View Sales",
    description: "Inspect retail sales invoices and daily branch summaries.",
    module: "Sales",
  },
  {
    key: "sales:create",
    label: "Create Sales",
    description: "Submit retail sale transactions in the assigned branch.",
    module: "Sales",
  },
  {
    key: "customers:view",
    label: "View Customers",
    description: "Browse branch customer records and billing history.",
    module: "Customers",
  },
  {
    key: "customers:manage",
    label: "Manage Customers",
    description: "Add or update branch customer profiles.",
    module: "Customers",
  },
  {
    key: "returns:view",
    label: "View Returns",
    description:
      "View medicine return and refund requests for assigned branch.",
    module: "Returns",
  },
  {
    key: "returns:manage",
    label: "Manage Returns",
    description: "Process eligible customer returns and credit notes.",
    module: "Returns",
  },
  {
    key: "notifications:view",
    label: "Notifications",
    description: "View branch operational alerts and stock notifications.",
    module: "Notifications",
  },
  {
    key: "profile:view",
    label: "My Profile",
    description: "View personal profile, assigned branch, and role details.",
    module: "My Profile",
  },
] as const;

export const DEFAULT_ROLE_PERMISSIONS: Record<
  StaffRole,
  StaffPermissionKey[]
> = {
  BRANCH_MANAGER: [
    "pos:billing",
    "medicine:search",
    "inventory:view",
    "inventory:manage",
    "sales:view",
    "sales:create",
    "customers:view",
    "customers:manage",
    "returns:view",
    "returns:manage",
    "notifications:view",
    "profile:view",
  ],
  PHARMACIST: [
    "pos:billing",
    "medicine:search",
    "inventory:view",
    "sales:view",
    "sales:create",
    "customers:view",
    "returns:view",
    "notifications:view",
    "profile:view",
  ],
  SALES_STAFF: [
    "pos:billing",
    "medicine:search",
    "sales:view",
    "sales:create",
    "customers:view",
    "customers:manage",
    "notifications:view",
    "profile:view",
  ],
  STAFF: [
    "medicine:search",
    "inventory:view",
    "notifications:view",
    "profile:view",
  ],
};

export function sanitizeStaffPermissions(
  input: unknown
): StaffPermissionKey[] {
  if (!Array.isArray(input)) return [];
  const allowed = new Set<string>(STAFF_PERMISSIONS);
  const filtered = input.filter(
    (item): item is StaffPermissionKey =>
      typeof item === "string" && allowed.has(item)
  );
  // Every staff member retains access to their own profile view
  if (!filtered.includes("profile:view")) {
    filtered.push("profile:view");
  }
  return Array.from(new Set(filtered));
}

export function getStaffPermissionLabel(key: string): string {
  return (
    STAFF_PERMISSION_CATALOG.find((item) => item.key === key)?.label ??
    key.replaceAll(":", " ").replaceAll("_", " ")
  );
}
