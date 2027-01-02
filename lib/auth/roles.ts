export const ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "ORGANIZATION_ADMIN",
  "BRANCH_MANAGER",
  "PHARMACIST",
  "SALES_STAFF",
  "STAFF",
] as const;

export type Role = (typeof ROLES)[number];

export const PLATFORM_ROLES: readonly Role[] = ["SUPER_ADMIN", "ADMIN"];

export const STAFF_ROLES = [
  "BRANCH_MANAGER",
  "PHARMACIST",
  "SALES_STAFF",
  "STAFF",
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export const TENANT_ROLES: readonly Role[] = [
  "ORGANIZATION_ADMIN",
  ...STAFF_ROLES,
];

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Platform Admin",
  ORGANIZATION_ADMIN: "Organisation Admin",
  BRANCH_MANAGER: "Branch Manager",
  PHARMACIST: "Pharmacist",
  SALES_STAFF: "Sales Staff",
  STAFF: "General Staff",
};

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  BRANCH_MANAGER: "Branch Manager",
  PHARMACIST: "Pharmacist",
  SALES_STAFF: "Sales Staff",
  STAFF: "General Staff",
};

export const ACCOUNT_STATUSES = [
  "PENDING_INVITATION",
  "INVITED",
  "ACTIVE",
  "INACTIVE",
  "BLOCKED",
  "SUSPENDED",
] as const;

export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const ALL_PERMISSIONS = [
  "admins:manage",
  "organizations:read",
  "organizations:create",
  "organizations:update",
  "organizations:suspend",
  "subscriptions:read",
  "subscriptions:manage",
  "audit:read",
] as const;

export type Permission = (typeof ALL_PERMISSIONS)[number];

export const ADMIN_ASSIGNABLE_PERMISSIONS = [
  "organizations:read",
  "organizations:create",
  "organizations:update",
  "organizations:suspend",
  "subscriptions:read",
  "subscriptions:manage",
  "audit:read",
] as const satisfies readonly Permission[];

export type AssignablePermission =
  (typeof ADMIN_ASSIGNABLE_PERMISSIONS)[number];

export const PERMISSION_LABELS: Record<
  AssignablePermission,
  { label: string; description: string }
> = {
  "organizations:read": {
    label: "View Organizations",
    description: "View onboarded pharmacy organizations and their branches.",
  },
  "organizations:create": {
    label: "Create Organizations",
    description: "Register new pharmacy organizations and send owner invitations.",
  },
  "organizations:update": {
    label: "Update Organizations",
    description: "Edit organization details and resend owner invitations.",
  },
  "organizations:suspend": {
    label: "Suspend Organizations",
    description: "Suspend or reactivate pharmacy organizations.",
  },
  "subscriptions:read": {
    label: "View Subscriptions",
    description: "View organization subscription plans and billing status.",
  },
  "subscriptions:manage": {
    label: "Manage Subscriptions",
    description: "Assign plans, limits, and update subscription statuses.",
  },
  "audit:read": {
    label: "View Audit Logs",
    description: "Inspect platform security and onboarding audit logs.",
  },
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function isSuperAdmin(role: unknown): boolean {
  return role === "SUPER_ADMIN";
}

export function isPlatformRole(role: unknown): boolean {
  return (
    typeof role === "string" &&
    (PLATFORM_ROLES as readonly string[]).includes(role)
  );
}

export function isTenantRole(role: unknown): boolean {
  return (
    typeof role === "string" &&
    (TENANT_ROLES as readonly string[]).includes(role)
  );
}

export function isAccountStatus(value: unknown): value is AccountStatus {
  return (
    typeof value === "string" &&
    (ACCOUNT_STATUSES as readonly string[]).includes(value)
  );
}

export function normalizePermissions(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string" && value.trim().length > 0) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string");
      }
    } catch {
      return value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export function normalizeBranchIds(value: unknown): string[] {
  return normalizePermissions(value);
}

export function sanitizeAssignablePermissions(
  input: unknown
): AssignablePermission[] {
  const list = normalizePermissions(input);
  const allowed = new Set<string>(ADMIN_ASSIGNABLE_PERMISSIONS);
  return Array.from(
    new Set(list.filter((p): p is AssignablePermission => allowed.has(p)))
  );
}

export function hasPermission(
  role: unknown,
  userPermissions: unknown,
  required: Permission
): boolean {
  if (role === "SUPER_ADMIN") return true;
  if (role !== "ADMIN") return false;
  if (required === "admins:manage") return false;
  return normalizePermissions(userPermissions).includes(required);
}

/**
 * Only ORGANIZATION_ADMIN may access /admin/dashboard.
 * All staff roles (BRANCH_MANAGER, PHARMACIST, SALES_STAFF, STAFF) use /staff/dashboard.
 */
export function isOrgAdminPortalRole(role: unknown): boolean {
  return role === "ORGANIZATION_ADMIN" || role === "ORGANISATION_ADMIN";
}

export function isStaffRole(role: unknown): role is StaffRole {
  return (
    typeof role === "string" &&
    (STAFF_ROLES as readonly string[]).includes(role)
  );
}

export function getLoginPathForRole(role: unknown): string {
  if (isSuperAdmin(role)) return "/super-admin/login";
  return "/login";
}

export function getDefaultRedirectForRole(role: unknown): string {
  if (isSuperAdmin(role)) return "/super-admin/dashboard";
  if (isOrgAdminPortalRole(role)) return "/admin/dashboard";
  if (isStaffRole(role)) return "/staff/dashboard";
  return "/login";
}
