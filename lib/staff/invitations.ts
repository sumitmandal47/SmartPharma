import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import {
  StaffInvitation,
  type StaffInvitationPurpose,
} from "@/models/StaffInvitation";
import { StaffPermission } from "@/models/StaffPermission";
import {
  DEFAULT_ROLE_PERMISSIONS,
  STAFF_PERMISSION_CATALOG,
} from "@/lib/staff/permissions";
import { STAFF_ROLE_LABELS, STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";
import {
  generateSecureToken,
  getInvitationExpiryDate,
  hashToken,
} from "@/lib/security/tokens";
import { getAppBaseUrl } from "@/lib/env";
import { sendInvitationEmail, type EmailSendResult } from "@/lib/email/mailer";

export interface IssueStaffInvitationResult {
  invitationId: string;
  expiresAt: Date;
  emailResult: EmailSendResult;
  devSetupUrl?: string;
}

/**
 * Ensures the staff_permissions collection holds the canonical permission catalog.
 * Safe and idempotent to call before rendering or saving permissions.
 */
export async function ensureStaffPermissionCatalog(): Promise<void> {
  await connectToDatabase();
  const ops = STAFF_PERMISSION_CATALOG.map((perm) => {
    const defaultRoles = STAFF_ROLES.filter((role) =>
      DEFAULT_ROLE_PERMISSIONS[role].includes(perm.key)
    );
    return {
      updateOne: {
        filter: { key: perm.key },
        update: {
          $set: {
            label: perm.label,
            description: perm.description,
            module: perm.module,
            defaultRoles,
            isActive: true,
          },
        },
        upsert: true,
      },
    };
  });
  await StaffPermission.bulkWrite(ops);
}

/**
 * Revokes previous pending staff invitations of the same purpose for the user,
 * stores a SHA-256 hashed 24-hour one-time token in StaffInvitation, and sends
 * an email with the setup link (never a plaintext password).
 */
export async function issueStaffInvitation(input: {
  userId: string;
  membershipId: mongoose.Types.ObjectId;
  organisationId: mongoose.Types.ObjectId;
  branchId: mongoose.Types.ObjectId;
  email: string;
  fullName: string;
  role: StaffRole;
  purpose?: StaffInvitationPurpose;
  organizationName: string;
  invitedByUserId: string;
  invitedByEmail: string;
}): Promise<IssueStaffInvitationResult> {
  await connectToDatabase();
  const purpose: StaffInvitationPurpose = input.purpose ?? "INVITATION";

  await StaffInvitation.updateMany(
    { userId: input.userId, status: "PENDING", purpose },
    { $set: { status: "REVOKED" } }
  );

  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = getInvitationExpiryDate();

  const invitation = await StaffInvitation.create({
    tokenHash,
    userId: input.userId,
    membershipId: input.membershipId,
    organisationId: input.organisationId,
    branchId: input.branchId,
    email: input.email.trim().toLowerCase(),
    fullName: input.fullName.trim(),
    role: input.role,
    purpose,
    organizationName: input.organizationName,
    status: "PENDING",
    expiresAt,
    invitedByUserId: input.invitedByUserId,
    invitedByEmail: input.invitedByEmail.toLowerCase(),
  });

  const setupUrl = `${getAppBaseUrl()}/setup-password?token=${encodeURIComponent(rawToken)}`;
  const roleLabel =
    purpose === "PASSWORD_RESET"
      ? `${STAFF_ROLE_LABELS[input.role]} (Password Reset)`
      : STAFF_ROLE_LABELS[input.role];

  const emailResult = await sendInvitationEmail({
    to: input.email,
    recipientName: input.fullName,
    roleLabel,
    organizationName: input.organizationName,
    setupUrl,
    expiresAt,
  });

  return {
    invitationId: String(invitation._id),
    expiresAt,
    emailResult,
    devSetupUrl:
      process.env.NODE_ENV !== "production" && !emailResult.sent
        ? setupUrl
        : undefined,
  };
}
