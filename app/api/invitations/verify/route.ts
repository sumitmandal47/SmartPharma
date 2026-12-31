import { connectToDatabase } from "@/lib/db/mongoose";
import { hashToken } from "@/lib/security/tokens";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { Invitation } from "@/models/Invitation";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`invite:verify:${ip}`, 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const { searchParams } = new URL(request.url);
  const rawToken = searchParams.get("token")?.trim();

  if (!rawToken || rawToken.length < 20) {
    return Response.json(
      { valid: false, error: "Invalid or missing invitation token." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    const tokenHash = hashToken(rawToken);
    const invitation = await Invitation.findOne({ tokenHash }).lean();

    if (!invitation) {
      return Response.json(
        { valid: false, error: "Invitation link is invalid or has already been replaced." },
        { status: 404 }
      );
    }

    if (invitation.status === "ACCEPTED") {
      return Response.json(
        { valid: false, error: "This invitation link has already been used." },
        { status: 410 }
      );
    }

    if (invitation.status === "REVOKED") {
      return Response.json(
        { valid: false, error: "This invitation link was revoked. Request a new invite." },
        { status: 410 }
      );
    }

    if (invitation.expiresAt.getTime() < Date.now()) {
      await Invitation.updateOne(
        { _id: invitation._id },
        { $set: { status: "EXPIRED" } }
      );
      return Response.json(
        { valid: false, error: "This invitation link has expired (24-hour limit)." },
        { status: 410 }
      );
    }

    return Response.json({
      valid: true,
      invitation: {
        fullName: invitation.fullName,
        email: invitation.email,
        role: invitation.role,
        type: invitation.type,
        organizationName: invitation.organizationName ?? null,
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (error) {
    console.error(
      "[api/invitations/verify] Error:",
      error instanceof Error ? error.message : "unknown error"
    );
    return Response.json(
      { valid: false, error: "Failed to verify invitation." },
      { status: 500 }
    );
  }
}
