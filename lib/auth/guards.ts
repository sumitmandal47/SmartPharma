import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getAuth } from "@/lib/auth/auth";
import { getMongoDb } from "@/lib/db/mongoose";
import {
  type AccountStatus,
  hasPermission,
  isAccountStatus,
  isOrgAdminPortalRole,
  isPlatformRole,
  isRole,
  isStaffRole,
  isSuperAdmin,
  isTenantRole,
  normalizeBranchIds,
  normalizePermissions,
  type Permission,
  type Role,
} from "@/lib/auth/roles";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: Role;
  status: AccountStatus;
  phone?: string;
  organizationId?: string;
  branchId?: string;
  membershipId?: string;
  branchIds: string[];
  permissions: string[];
}

export interface ImpersonatorInfo {
  id: string;
  name: string;
  email: string;
}

export interface AuthenticatedSession {
  user: AuthenticatedUser;
  sessionId: string;
  expiresAt: Date;
  createdAt?: Date;
  impersonatedBy?: string;
  impersonator?: ImpersonatorInfo;
}

export class AuthGuardError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthGuardError";
    this.status = status;
  }
}

/**
 * Validates the Better Auth session AND reloads authoritative role, status,
 * permissions, and organization binding directly from MongoDB so stale
 * cookie cache values can never bypass suspensions or revoked permissions.
 */
export async function getServerSession(
  incomingHeaders?: Headers
): Promise<AuthenticatedSession | null> {
  const auth = await getAuth();
  const hdrs = incomingHeaders ?? (await headers());
  const session = await auth.api.getSession({
    headers: hdrs,
    query: { disableCookieCache: true },
  });

  if (!session?.user?.id || !session?.session?.id) {
    return null;
  }

  const { db } = await getMongoDb();
  const userCollection = db.collection("user");
  const lookup = ObjectId.isValid(session.user.id)
    ? { $or: [{ _id: new ObjectId(session.user.id) }, { id: session.user.id }] }
    : { id: session.user.id };

  const userDoc = await userCollection.findOne(lookup, {
    projection: {
      name: 1,
      email: 1,
      emailVerified: 1,
      role: 1,
      status: 1,
      phone: 1,
      organizationId: 1,
      branchIds: 1,
      permissions: 1,
    },
  });

  if (!userDoc) return null;

  let role: Role = isRole(userDoc.role) ? userDoc.role : "STAFF";
  const status: AccountStatus = isAccountStatus(userDoc.status)
    ? userDoc.status
    : "ACTIVE";

  if (status !== "ACTIVE") {
    return null;
  }

  const organizationId =
    typeof userDoc.organizationId === "string" && userDoc.organizationId
      ? userDoc.organizationId
      : undefined;

  let branchIds = normalizeBranchIds(userDoc.branchIds);
  let permissions = normalizePermissions(userDoc.permissions);
  let branchId: string | undefined = branchIds[0];
  let membershipId: string | undefined;

  // Enforce active organization check on every server-side session load
  if (isTenantRole(role) && organizationId) {
    if (!ObjectId.isValid(organizationId)) {
      return null;
    }
    const orgDoc = await db.collection("organizations").findOne(
      { _id: new ObjectId(organizationId) },
      { projection: { status: 1 } }
    );
    if (!orgDoc || orgDoc.status === "SUSPENDED") {
      return null;
    }

    // For staff accounts, reload authoritative membership, branch, role, and permissions
    if (isStaffRole(role)) {
      const membershipDoc = await db
        .collection("organisation_memberships")
        .findOne(
          {
            userId: session.user.id,
            organisationId: new ObjectId(organizationId),
          },
          {
            projection: {
              _id: 1,
              branchId: 1,
              role: 1,
              status: 1,
              permissions: 1,
            },
          }
        );

      if (membershipDoc) {
        if (membershipDoc.status !== "ACTIVE") {
          return null;
        }
        if (isRole(membershipDoc.role)) {
          role = membershipDoc.role;
        }
        membershipId = String(membershipDoc._id);
        if (membershipDoc.branchId) {
          const assignedBranchId = String(membershipDoc.branchId);
          const branchDoc = await db.collection("branches").findOne(
            {
              _id: new ObjectId(assignedBranchId),
              organizationId: new ObjectId(organizationId),
            },
            { projection: { status: 1 } }
          );
          if (!branchDoc || branchDoc.status !== "ACTIVE") {
            return null;
          }
          branchId = assignedBranchId;
          branchIds = [assignedBranchId];
        }
        permissions = normalizePermissions(membershipDoc.permissions);
      }
    }
  }

  const rawImpersonatedBy =
    "impersonatedBy" in session.session &&
    typeof (session.session as { impersonatedBy?: unknown }).impersonatedBy === "string" &&
    (session.session as { impersonatedBy?: string }).impersonatedBy
      ? (session.session as { impersonatedBy: string }).impersonatedBy
      : undefined;

  let impersonator: ImpersonatorInfo | undefined;
  if (rawImpersonatedBy) {
    const impLookup = ObjectId.isValid(rawImpersonatedBy)
      ? { $or: [{ _id: new ObjectId(rawImpersonatedBy) }, { id: rawImpersonatedBy }] }
      : { id: rawImpersonatedBy };
    const impDoc = await userCollection.findOne(impLookup, {
      projection: { name: 1, email: 1, role: 1, status: 1 },
    });
    if (!impDoc || impDoc.role !== "SUPER_ADMIN" || impDoc.status !== "ACTIVE") {
      // Invalidate impersonated session if original Super Admin is no longer active
      return null;
    }
    impersonator = {
      id: rawImpersonatedBy,
      name: typeof impDoc.name === "string" ? impDoc.name : "Super Admin",
      email: typeof impDoc.email === "string" ? impDoc.email : "",
    };
  }

  return {
    sessionId: session.session.id,
    expiresAt: new Date(session.session.expiresAt),
    createdAt: session.session.createdAt
      ? new Date(session.session.createdAt)
      : undefined,
    impersonatedBy: rawImpersonatedBy,
    impersonator,
    user: {
      id: session.user.id,
      name: typeof userDoc.name === "string" ? userDoc.name : session.user.name,
      email:
        typeof userDoc.email === "string" ? userDoc.email : session.user.email,
      emailVerified: Boolean(userDoc.emailVerified),
      role,
      status,
      phone: typeof userDoc.phone === "string" ? userDoc.phone : undefined,
      organizationId,
      branchId,
      membershipId,
      branchIds,
      permissions,
    },
  };
}

/**
 * Loads the raw Better Auth session for ending impersonation even if the
 * impersonated account or organization was suspended mid-session.
 */
export async function getRawImpersonationSession(incomingHeaders?: Headers): Promise<{
  sessionId: string;
  targetUserId: string;
  impersonatedBy: string;
  startedAt: Date;
} | null> {
  const auth = await getAuth();
  const hdrs = incomingHeaders ?? (await headers());
  const session = await auth.api.getSession({
    headers: hdrs,
    query: { disableCookieCache: true },
  });

  if (!session?.user?.id || !session?.session?.id) return null;

  const impersonatedBy =
    "impersonatedBy" in session.session &&
    typeof (session.session as { impersonatedBy?: unknown }).impersonatedBy === "string" &&
    (session.session as { impersonatedBy?: string }).impersonatedBy
      ? (session.session as { impersonatedBy: string }).impersonatedBy
      : undefined;

  if (!impersonatedBy) return null;

  return {
    sessionId: session.session.id,
    targetUserId: session.user.id,
    impersonatedBy,
    startedAt: session.session.createdAt
      ? new Date(session.session.createdAt)
      : new Date(),
  };
}

export async function requireApiAuth(
  request: Request
): Promise<AuthenticatedSession> {
  const session = await getServerSession(request.headers);
  if (!session) {
    throw new AuthGuardError("Authentication required.", 401);
  }
  return session;
}

export async function requireApiSuperAdmin(
  request: Request
): Promise<AuthenticatedSession> {
  const session = await requireApiAuth(request);
  if (session.impersonatedBy) {
    throw new AuthGuardError(
      "Impersonated sessions cannot access Super Admin endpoints.",
      403
    );
  }
  if (!isSuperAdmin(session.user.role)) {
    throw new AuthGuardError(
      "Super Admin privileges are required for this action.",
      403
    );
  }
  return session;
}

export async function requireApiPlatformRole(
  request: Request
): Promise<AuthenticatedSession> {
  const session = await requireApiAuth(request);
  if (session.impersonatedBy) {
    throw new AuthGuardError(
      "Impersonated sessions cannot access platform administration endpoints.",
      403
    );
  }
  if (!isPlatformRole(session.user.role)) {
    throw new AuthGuardError("Platform administrator access required.", 403);
  }
  return session;
}

export async function requireApiPermission(
  request: Request,
  permission: Permission
): Promise<AuthenticatedSession> {
  const session = await requireApiPlatformRole(request);
  if (!hasPermission(session.user.role, session.user.permissions, permission)) {
    throw new AuthGuardError(
      `Missing required permission: ${permission}`,
      403
    );
  }
  return session;
}

export async function requireApiTenantUser(
  request: Request
): Promise<AuthenticatedSession & { user: AuthenticatedUser & { organizationId: string } }> {
  const session = await requireApiAuth(request);
  if (!isTenantRole(session.user.role) || !session.user.organizationId) {
    throw new AuthGuardError("Organization workspace access required.", 403);
  }
  return session as AuthenticatedSession & {
    user: AuthenticatedUser & { organizationId: string };
  };
}

export async function requireApiOrgAdmin(
  request: Request
): Promise<AuthenticatedSession & { user: AuthenticatedUser & { organizationId: string } }> {
  const session = await requireApiAuth(request);
  if (
    !isOrgAdminPortalRole(session.user.role) ||
    !session.user.organizationId ||
    !ObjectId.isValid(session.user.organizationId)
  ) {
    throw new AuthGuardError(
      "Organisation Admin privileges are required for this action.",
      403
    );
  }
  return session as AuthenticatedSession & {
    user: AuthenticatedUser & { organizationId: string };
  };
}

export async function requireApiStaffUser(
  request: Request
): Promise<AuthenticatedSession & { user: AuthenticatedUser & { organizationId: string } }> {
  const session = await requireApiAuth(request);
  if (
    !isStaffRole(session.user.role) ||
    !session.user.organizationId ||
    !ObjectId.isValid(session.user.organizationId)
  ) {
    throw new AuthGuardError("Staff workspace access required.", 403);
  }
  return session as AuthenticatedSession & {
    user: AuthenticatedUser & { organizationId: string };
  };
}

export function hasStaffPermission(
  session: AuthenticatedSession,
  permission: string
): boolean {
  if (isOrgAdminPortalRole(session.user.role)) return true;
  if (!isStaffRole(session.user.role)) return false;
  return session.user.permissions.includes(permission);
}

export async function requireApiTenantPermission(
  request: Request,
  permission: string
): Promise<AuthenticatedSession & { user: AuthenticatedUser & { organizationId: string } }> {
  const session = await requireApiTenantUser(request);
  if (!hasStaffPermission(session, permission)) {
    throw new AuthGuardError(
      `Missing required permission: ${permission}`,
      403
    );
  }
  return session;
}

/**
 * Strict tenant isolation guard.
 * Never trusts organizationId supplied by client when the caller is a tenant user.
 */
export function assertTenantAccess(
  session: AuthenticatedSession,
  targetOrganizationId: string
): void {
  if (isPlatformRole(session.user.role)) return;
  if (
    !session.user.organizationId ||
    session.user.organizationId !== targetOrganizationId
  ) {
    throw new AuthGuardError("Cross-tenant access denied.", 403);
  }
}

/**
 * Strict branch isolation guard for tenant endpoints.
 * ORGANIZATION_ADMIN can access all branches in their organization;
 * BRANCH_MANAGER and STAFF can access only branches assigned to them.
 */
export function assertBranchAccess(
  session: AuthenticatedSession,
  targetBranchId: string
): void {
  if (session.user.role === "ORGANIZATION_ADMIN") return;
  if (isPlatformRole(session.user.role)) return;
  if (!session.user.branchIds.includes(targetBranchId)) {
    throw new AuthGuardError("Branch access denied.", 403);
  }
}

export type PageAccessResult<
  TSession extends AuthenticatedSession = AuthenticatedSession,
> =
  | { allowed: true; session: TSession }
  | { allowed: false; session: AuthenticatedSession; reason: string };

/**
 * Super Admin page guard:
 * - Unauthenticated -> redirects to /super-admin/login
 * - Authenticated non-SUPER_ADMIN -> returns { allowed: false } so the page
 *   renders a 403 Access Denied view without exposing Super Admin UI or data.
 */
export async function checkPageSuperAdminSession(): Promise<PageAccessResult> {
  const session = await getServerSession();
  if (!session) {
    redirect("/super-admin/login");
  }
  if (session.impersonatedBy || !isSuperAdmin(session.user.role)) {
    return {
      allowed: false,
      session,
      reason: session.impersonatedBy
        ? "You are currently impersonating another account. Return to Super Admin to access this dashboard."
        : "This dashboard is restricted exclusively to the Platform Super Admin account.",
    };
  }
  return { allowed: true, session };
}

/**
 * Organisation Admin page guard (/admin/dashboard):
 * - Unauthenticated -> redirects to /login
 * - SUPER_ADMIN -> immediately redirects to /super-admin/dashboard
 * - BRANCH_MANAGER / PHARMACIST / SALES_STAFF / STAFF -> returns { allowed: false } for 403 Access Denied
 */
export async function checkPageOrgAdminSession(): Promise<
  PageAccessResult<
    AuthenticatedSession & { user: AuthenticatedUser & { organizationId: string } }
  >
> {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (isSuperAdmin(session.user.role)) {
    redirect("/super-admin/dashboard");
  }
  if (!isOrgAdminPortalRole(session.user.role) || !session.user.organizationId) {
    return {
      allowed: false,
      session,
      reason:
        "This dashboard is restricted exclusively to Organisation Admin accounts.",
    };
  }
  return {
    allowed: true,
    session: session as AuthenticatedSession & {
      user: AuthenticatedUser & { organizationId: string };
    },
  };
}

/**
 * Staff page guard (/staff/dashboard):
 * - Unauthenticated -> redirects to /login
 * - SUPER_ADMIN -> immediately redirects to /super-admin/dashboard
 * - Non-STAFF -> returns { allowed: false } for 403 Access Denied
 */
export async function checkPageStaffSession(): Promise<
  PageAccessResult<
    AuthenticatedSession & { user: AuthenticatedUser & { organizationId: string } }
  >
> {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (isSuperAdmin(session.user.role)) {
    redirect("/super-admin/dashboard");
  }
  if (!isStaffRole(session.user.role) || !session.user.organizationId) {
    return {
      allowed: false,
      session,
      reason:
        "This dashboard is restricted to assigned Staff accounts.",
    };
  }
  return {
    allowed: true,
    session: session as AuthenticatedSession & {
      user: AuthenticatedUser & { organizationId: string };
    },
  };
}

export async function requirePagePlatformSession(): Promise<AuthenticatedSession> {
  const session = await getServerSession();
  if (!session) {
    redirect("/super-admin/login");
  }
  if (session.impersonatedBy || !isSuperAdmin(session.user.role)) {
    redirect("/super-admin/login?error=forbidden");
  }
  return session;
}

export async function requirePageSuperAdminSession(): Promise<AuthenticatedSession> {
  return requirePagePlatformSession();
}

export async function requirePageTenantSession(): Promise<
  AuthenticatedSession & { user: AuthenticatedUser & { organizationId: string } }
> {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (isSuperAdmin(session.user.role)) {
    redirect("/super-admin/dashboard");
  }
  if (!isTenantRole(session.user.role) || !session.user.organizationId) {
    redirect("/login");
  }
  return session as AuthenticatedSession & {
    user: AuthenticatedUser & { organizationId: string };
  };
}

export function handleGuardError(error: unknown): Response {
  if (error instanceof AuthGuardError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  console.error(
    "[api] Unexpected error:",
    error instanceof Error ? error.message : "unknown error"
  );
  return Response.json({ error: "Internal server error." }, { status: 500 });
}
