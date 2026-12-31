import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getAuth } from "@/lib/auth/auth";
import { getMongoDb } from "@/lib/db/mongoose";
import {
  type AccountStatus,
  hasPermission,
  isAccountStatus,
  isPlatformRole,
  isRole,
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
  branchIds: string[];
  permissions: string[];
}

export interface AuthenticatedSession {
  user: AuthenticatedUser;
  sessionId: string;
  expiresAt: Date;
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

  const role: Role = isRole(userDoc.role) ? userDoc.role : "STAFF";
  const status: AccountStatus = isAccountStatus(userDoc.status)
    ? userDoc.status
    : "ACTIVE";

  if (status !== "ACTIVE") {
    return null;
  }

  return {
    sessionId: session.session.id,
    expiresAt: new Date(session.session.expiresAt),
    user: {
      id: session.user.id,
      name: typeof userDoc.name === "string" ? userDoc.name : session.user.name,
      email:
        typeof userDoc.email === "string" ? userDoc.email : session.user.email,
      emailVerified: Boolean(userDoc.emailVerified),
      role,
      status,
      phone: typeof userDoc.phone === "string" ? userDoc.phone : undefined,
      organizationId:
        typeof userDoc.organizationId === "string" && userDoc.organizationId
          ? userDoc.organizationId
          : undefined,
      branchIds: normalizeBranchIds(userDoc.branchIds),
      permissions: normalizePermissions(userDoc.permissions),
    },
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

export async function requirePagePlatformSession(): Promise<AuthenticatedSession> {
  const session = await getServerSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (!isPlatformRole(session.user.role)) {
    redirect("/admin/login?error=forbidden");
  }
  return session;
}

export async function requirePageSuperAdminSession(): Promise<AuthenticatedSession> {
  const session = await requirePagePlatformSession();
  if (!isSuperAdmin(session.user.role)) {
    redirect("/admin/dashboard?error=super_admin_required");
  }
  return session;
}

export async function requirePageTenantSession(): Promise<
  AuthenticatedSession & { user: AuthenticatedUser & { organizationId: string } }
> {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (!isTenantRole(session.user.role) || !session.user.organizationId) {
    redirect(isPlatformRole(session.user.role) ? "/admin/dashboard" : "/login");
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
