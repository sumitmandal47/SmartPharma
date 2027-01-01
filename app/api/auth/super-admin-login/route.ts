import { ObjectId } from "mongodb";
import { getAuth } from "@/lib/auth/auth";
import { getMongoDb } from "@/lib/db/mongoose";
import { ensureSuperAdminBootstrapped } from "@/lib/auth/bootstrap-super-admin";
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
  const ipLimit = checkRateLimit(`sa-login:ip:${ip}`, 20, 60_000);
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
  const emailLimit = checkRateLimit(`sa-login:email:${email}:${ip}`, 10, 60_000);
  if (!emailLimit.allowed) return rateLimitResponse(emailLimit.resetAt);

  const meta = extractRequestMeta(request);

  try {
    await ensureSuperAdminBootstrapped();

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
        action: "SUPER_ADMIN_LOGIN_FAILED",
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

    // Strict portal role check BEFORE creating any session or cookie
    if (userDoc.role !== "SUPER_ADMIN") {
      await recordAuditLog({
        actorId: userId,
        actorEmail: email,
        actorRole: String(userDoc.role ?? "UNKNOWN"),
        action: "SUPER_ADMIN_PORTAL_ACCESS_DENIED",
        targetType: "USER",
        targetId: userId,
        outcome: "FAILURE",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      return Response.json(
        {
          error:
            "Access denied. Only the Platform Super Admin account can sign in through this portal.",
        },
        { status: 403 }
      );
    }

    if (userDoc.status === "SUSPENDED") {
      return Response.json(
        { error: "This Super Admin account is suspended." },
        { status: 403 }
      );
    }

    if (userDoc.status === "PENDING_INVITATION") {
      return Response.json(
        { error: "Account setup is incomplete. Please complete password setup first." },
        { status: 403 }
      );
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

    await recordAuditLog({
      actorId: userId,
      actorEmail: email,
      actorRole: "SUPER_ADMIN",
      action: "SUPER_ADMIN_LOGIN_SUCCESS",
      targetType: "USER",
      targetId: userId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    const response = Response.json({
      authenticated: true,
      redirectTo: "/super-admin/dashboard",
      user: {
        id: userId,
        name: String(userDoc.name ?? "Super Admin"),
        email,
        role: "SUPER_ADMIN",
      },
    });

    for (const cookie of signInResponse.headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }

    return response;
  } catch (error) {
    console.error(
      "[api/auth/super-admin-login] Error:",
      error instanceof Error ? error.message : "unknown error"
    );
    return Response.json(
      { error: "Unable to complete sign-in. Please try again." },
      { status: 500 }
    );
  }
}
