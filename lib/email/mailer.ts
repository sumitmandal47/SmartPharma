import nodemailer from "nodemailer";

export interface SendInvitationEmailInput {
  to: string;
  recipientName: string;
  roleLabel: string;
  organizationName?: string;
  setupUrl: string;
  expiresAt: Date;
}

export interface EmailSendResult {
  sent: boolean;
  provider: "smtp" | "dev-console" | "unconfigured";
  error?: string;
}

function getSmtpTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Sends a secure one-time password setup invitation link.
 * Never includes plaintext passwords.
 */
export async function sendInvitationEmail(
  input: SendInvitationEmailInput
): Promise<EmailSendResult> {
  const from =
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    "no-reply@smartpharmanetwork.local";
  const transport = getSmtpTransport();

  const subject = input.organizationName
    ? `You're invited to ${input.organizationName} on Smart Pharma Network`
    : `Set up your ${input.roleLabel} account on Smart Pharma Network`;

  const expiryText = input.expiresAt.toUTCString();
  const safeName = escapeHtml(input.recipientName);
  const safeRole = escapeHtml(input.roleLabel);
  const safeOrg = input.organizationName ? escapeHtml(input.organizationName) : null;
  const safeUrl = escapeHtml(input.setupUrl);

  const html = `
    <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #f8fbff; border-radius: 16px; border: 1px solid #dce8f8; color: #0a2453;">
      <div style="font-size: 20px; font-weight: 800; color: #0a2453; margin-bottom: 16px;">Smart Pharma Network</div>
      <h2 style="font-size: 18px; margin: 0 0 12px;">Hello ${safeName},</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Your <strong>${safeRole}</strong> account${safeOrg ? ` for <strong>${safeOrg}</strong>` : ""} has been prepared.
        For your security, please create your own password using the one-time setup link below:
      </p>
      <div style="margin: 24px 0;">
        <a href="${safeUrl}" style="display: inline-block; padding: 12px 24px; background: #1565d8; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: 700; font-size: 14px;">
          Set Up Password
        </a>
      </div>
      <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
        This link expires on <strong>${escapeHtml(expiryText)}</strong> (24 hours) and can only be used once.<br/>
        If you did not expect this invitation, you can safely ignore this email.
      </p>
    </div>
  `;

  const text = [
    `Hello ${input.recipientName},`,
    "",
    `Your ${input.roleLabel} account${input.organizationName ? ` for ${input.organizationName}` : ""} has been prepared on Smart Pharma Network.`,
    `Create your password using this one-time link (expires in 24 hours):`,
    input.setupUrl,
    "",
    `If you did not expect this invitation, ignore this email.`,
  ].join("\n");

  if (!transport) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[mailer:dev] SMTP not configured. Invitation link for ${input.to} (${input.roleLabel}): ${input.setupUrl}`
      );
      return { sent: false, provider: "dev-console" };
    }
    return {
      sent: false,
      provider: "unconfigured",
      error: "SMTP is not configured in production environment.",
    };
  }

  try {
    await transport.sendMail({
      from,
      to: input.to,
      subject,
      text,
      html,
    });
    return { sent: true, provider: "smtp" };
  } catch (err) {
    console.error(
      "[mailer] Failed to send invitation email:",
      err instanceof Error ? err.message : "unknown error"
    );
    return {
      sent: false,
      provider: "smtp",
      error: "Failed to deliver invitation email via SMTP.",
    };
  }
}
