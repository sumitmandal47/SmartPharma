import { ObjectId } from "mongodb";
import { getAuth } from "@/lib/auth/auth";
import { getMongoDb } from "@/lib/db/mongoose";
import {
  getDefaultRedirectForRole,
  isStaffRole,
  isTenantRole,
} from "@/lib/auth/roles";
import { loginSchema } from "@/lib/validations/auth";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

function buildCleanAuthHeaders(source: Headers): Headers {
  const next = new Headers();
  const origin = source.get("origin");
  const host = source.get("host");
  const ua = source.get("user-agent");
  const xff = source.get("x-forwarded-for");
  if (origin) next.set("origin", origin);
  if (host) next.set("host", host);
  if (ua) next.set("user-agent", ua);
  if (xff) next.set("x-forwarded-for", xff);
  return next;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`login:ip:${ip}`, 30, 60_000);
  if (!ipLimit.allowed) return rateLimitResponse(ipLimit.resetAt);

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Strictly validate only email & password — ignore any role passed from client
  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      { error: "Please enter a valid email address and password." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  const emailLimit = checkRateLimit(`login:email:${email}:${ip}`, 10, 60_000);
  if (!emailLimit.allowed) return rateLimitResponse(emailLimit.resetAt);

  const meta = extractRequestMeta(request);

  try {
    const auth = await getAuth();
    const ctx = await auth.$context;
    const { db } = await getMongoDb();

    const userDoc = await db.collection("user").findOne(
      { email },
      {
        projection: {
          _id: 1,
          id: 1,
          name: 1,
          email: 1,
          role: 1,
          status: 1,
          organizationId: 1,
          blockReason: 1,
        },
      }
    );

    if (!userDoc) {
      return Response.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    const userId =
      typeof userDoc.id === "string" && userDoc.id
        ? userDoc.id
        : String(userDoc._id);

    const idCandidates: Array<string | ObjectId> = [userId];
    if (ObjectId.isValid(userId)) idCandidates.push(new ObjectId(userId));

    const accountDoc = await db.collection("account").findOne(
      { providerId: "credential", userId: { $in: idCandidates } },
      { projection: { password: 1 } }
    );

    const hashedPassword =
      typeof accountDoc?.password === "string" ? accountDoc.password : null;

    if (!hashedPassword) {
      return Response.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    const passwordValid = await ctx.password.verify({
      hash: hashedPassword,
      password,
    });

    if (!passwordValid) {
      await recordAuditLog({
        actorId: userId,
        actorEmail: email,
        actorRole: String(userDoc.role ?? "UNKNOWN"),
        action: "TENANT_LOGIN_FAILED",
        targetType: "USER",
        targetId: userId,
        outcome: "FAILURE",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      return Response.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    const role = typeof userDoc.role === "string" ? userDoc.role : "";

    // Explicitly block Super Admin from logging in via the general portal
    // BEFORE creating any session or cookie
    if (role === "SUPER_ADMIN") {
      await recordAuditLog({
        actorId: userId,
        actorEmail: email,
        actorRole: "SUPER_ADMIN",
        action: "GENERAL_PORTAL_DENIED_SUPER_ADMIN",
        targetType: "USER",
        targetId: userId,
        outcome: "FAILURE",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      return Response.json(
        {
          error:
            "Super Admin accounts cannot sign in here. Please use the Super Admin login portal.",
        },
        { status: 403 }
      );
    }

    // Only Organisation Admin, Branch Admin (BRANCH_MANAGER), and Staff allowed
    if (!isTenantRole(role)) {
      return Response.json(
        {
          error:
            "This login portal is restricted to Pharmacy Organisation Admins, Branch Admins, and Staff.",
        },
        { status: 403 }
      );
    }

    if (
      userDoc.status === "PENDING_INVITATION" ||
      userDoc.status === "INVITED"
    ) {
      return Response.json(
        {
          error:
            "Please complete your password setup using your invitation link before signing in.",
        },
        { status: 403 }
      );
    }

    if (userDoc.status === "INACTIVE") {
      await recordAuditLog({
        actorId: userId,
        actorEmail: email,
        actorRole: role,
        action: "LOGIN_DENIED_INACTIVE",
        targetType: "USER",
        targetId: userId,
        organizationId:
          typeof userDoc.organizationId === "string"
            ? userDoc.organizationId
            : undefined,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      return Response.json(
        {
          error:
            "Your account has been deactivated. Please contact your Organisation Admin.",
        },
        { status: 403 }
      );
    }

    if (userDoc.status === "BLOCKED" || userDoc.status === "SUSPENDED") {
      const isBlocked =
        userDoc.status === "BLOCKED" ||
        (typeof userDoc.blockReason === "string" &&
          userDoc.blockReason.trim().length > 0);
      await recordAuditLog({
        actorId: userId,
        actorEmail: email,
        actorRole: role,
        action: isBlocked ? "LOGIN_DENIED_BLOCKED" : "LOGIN_DENIED_SUSPENDED",
        targetType: "USER",
        targetId: userId,
        organizationId:
          typeof userDoc.organizationId === "string"
            ? userDoc.organizationId
            : undefined,
        outcome: "DENIED",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      return Response.json(
        {
          error: isBlocked
            ? "Your account has been blocked. Please contact your administrator."
            : "Your account has been suspended. Please contact your administrator.",
        },
        { status: 403 }
      );
    }

    const organizationId =
      typeof userDoc.organizationId === "string" && userDoc.organizationId
        ? userDoc.organizationId
        : null;

    if (!organizationId || !ObjectId.isValid(organizationId)) {
      return Response.json(
        {
          error:
            "No pharmacy organization is linked to this account. Please contact support.",
        },
        { status: 403 }
      );
    }

    const orgDoc = await db.collection("organizations").findOne(
      { _id: new ObjectId(organizationId) },
      { projection: { status: 1 } }
    );

    if (!orgDoc) {
      return Response.json(
        { error: "Assigned organization was not found." },
        { status: 403 }
      );
    }

    if (orgDoc.status === "SUSPENDED") {
      return Response.json(
        {
          error:
            "Your organization account is suspended. Please contact support.",
        },
        { status: 403 }
      );
    }

    // Authoritative membership & branch verification for staff roles
    if (isStaffRole(role)) {
      const membership = await db
        .collection("organisation_memberships")
        .findOne(
          {
            userId,
            organisationId: new ObjectId(organizationId),
          },
          { projection: { status: 1, branchId: 1, role: 1 } }
        );

      if (membership) {
        if (membership.status === "INVITED") {
          return Response.json(
            {
              error:
                "Please complete your password setup using your invitation link before signing in.",
            },
            { status: 403 }
          );
        }
        if (membership.status === "INACTIVE") {
          return Response.json(
            {
              error:
                "Your staff account is inactive. Please contact your Organisation Admin.",
            },
            { status: 403 }
          );
        }
        if (membership.status === "BLOCKED") {
          return Response.json(
            {
              error:
                "Your staff account has been blocked. Please contact your Organisation Admin.",
            },
            { status: 403 }
          );
        }
        if (membership.branchId) {
          const branch = await db.collection("branches").findOne(
            {
              _id: membership.branchId,
              organizationId: new ObjectId(organizationId),
            },
            { projection: { status: 1 } }
          );
          if (!branch || branch.status !== "ACTIVE") {
            return Response.json(
              {
                error:
                  "Your assigned branch is unavailable or inactive. Please contact your Organisation Admin.",
              },
              { status: 403 }
            );
          }
        }
      }
    }

    // Clear any prior session bound to this browser to prevent conflicting sessions
    try {
      await auth.api.signOut({ headers: request.headers });
    } catch {
      // Safe no-op when no existing session is present
    }

    const signInResponse = await auth.api.signInEmail({
      body: {
        email,
        password,
        rememberMe: true,
      },
      headers: buildCleanAuthHeaders(request.headers),
      asResponse: true,
    });

    if (!signInResponse.ok) {
      const errBody = (await signInResponse.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;
      return Response.json(
        { error: errBody?.message || errBody?.error || "Authentication failed." },
        { status: signInResponse.status }
      );
    }

    const redirectTo = getDefaultRedirectForRole(role);

    await recordAuditLog({
      actorId: userId,
      actorEmail: email,
      actorRole: role,
      action: "TENANT_LOGIN_SUCCESS",
      targetType: "USER",
      targetId: userId,
      organizationId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { redirectTo },
    });

    const response = Response.json({
      authenticated: true,
      redirectTo,
      user: {
        id: userId,
        name: String(userDoc.name ?? ""),
        email,
        role,
        organizationId,
      },
    });

    for (const cookie of signInResponse.headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }

    return response;
  } catch (error) {
    console.error(
      "[api/auth/login] Error:",
      error instanceof Error ? error.message : "unknown error"
    );
    return Response.json(
      { error: "Unable to complete sign-in. Please try again." },
      { status: 500 }
    );
  }
}
