import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { Invitation, type InvitationType } from "@/models/Invitation";
import {
  generateSecureToken,
  getInvitationExpiryDate,
  hashToken,
} from "@/lib/security/tokens";
import { getAppBaseUrl } from "@/lib/env";
import { sendInvitationEmail, type EmailSendResult } from "@/lib/email/mailer";

const ROLE_DISPLAY_LABELS: Record<string, string> = {
  ADMIN: "Platform Administrator",
  ORGANIZATION_ADMIN: "Organization Administrator",
  BRANCH_MANAGER: "Branch Manager",
  STAFF: "Staff Member",
};

export interface IssueInvitationResult {
  invitationId: string;
  expiresAt: Date;
  emailResult: EmailSendResult;
  devSetupUrl?: string;
}

/**
 * Revokes prior pending invitations for the same user, stores a SHA-256 hashed
 * 24-hour one-time token, and dispatches the invitation email (never a password).
 */
export async function issueInvitation(input: {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  type: InvitationType;
  organizationId?: string;
  organizationName?: string;
  invitedByUserId: string;
  invitedByEmail: string;
}): Promise<IssueInvitationResult> {
  await connectToDatabase();

  // Revoke any earlier pending invitation for this user so only the latest link works
  await Invitation.updateMany(
    { userId: input.userId, status: "PENDING" },
    { $set: { status: "REVOKED" } }
  );

  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = getInvitationExpiryDate();

  const invitation = await Invitation.create({
    tokenHash,
    userId: input.userId,
    email: input.email.trim().toLowerCase(),
    fullName: input.fullName.trim(),
    role: input.role,
    type: input.type,
    organizationId:
      input.organizationId && mongoose.Types.ObjectId.isValid(input.organizationId)
        ? new mongoose.Types.ObjectId(input.organizationId)
        : undefined,
    organizationName: input.organizationName,
    status: "PENDING",
    expiresAt,
    invitedByUserId: input.invitedByUserId,
    invitedByEmail: input.invitedByEmail.toLowerCase(),
  });

  const setupUrl = `${getAppBaseUrl()}/setup-password?token=${encodeURIComponent(rawToken)}`;

  const emailResult = await sendInvitationEmail({
    to: input.email,
    recipientName: input.fullName,
    roleLabel: ROLE_DISPLAY_LABELS[input.role] ?? input.role,
    organizationName: input.organizationName,
    setupUrl,
    expiresAt,
  });

  return {
    invitationId: String(invitation._id),
    expiresAt,
    emailResult,
    // Expose link in response ONLY outside production when SMTP is absent
    devSetupUrl:
      process.env.NODE_ENV !== "production" && !emailResult.sent
        ? setupUrl
        : undefined,
  };
}
