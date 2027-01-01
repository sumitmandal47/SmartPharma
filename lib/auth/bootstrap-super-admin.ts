import { getMongoDb } from "@/lib/db/mongoose";
import {
  createAuthUserWithRole,
  findAuthUserByEmail,
} from "@/lib/auth/user-store";
import { recordAuditLog } from "@/lib/audit";

const globalForBootstrap = globalThis as unknown as {
  __spnSuperAdminBootstrapPromise?: Promise<void>;
};

/**
 * Ensures at most one SUPER_ADMIN record exists in MongoDB using credentials
 * configured exclusively in environment variables (.env.local).
 *
 * - Safe and idempotent: returns immediately if a SUPER_ADMIN already exists.
 * - Never overwrites an existing SUPER_ADMIN account or creates duplicates.
 * - Never logs or exposes sensitive credential values.
 */
async function runBootstrap(): Promise<void> {
  const { db } = await getMongoDb();
  const existingSuperAdmin = await db
    .collection("user")
    .findOne({ role: "SUPER_ADMIN" }, { projection: { _id: 1 } });

  if (existingSuperAdmin) {
    return;
  }

  const name = process.env.SUPER_ADMIN_NAME?.trim() || "Platform Owner";
  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD?.trim();

  if (!email || !password || password.length < 8) {
    // Missing or invalid env configuration; do not create a fallback account.
    return;
  }

  // Prevent email collision with an existing non-Super-Admin account
  const existingByEmail = await findAuthUserByEmail(email);
  if (existingByEmail) {
    console.warn(
      "[auth:bootstrap] Skipped Super Admin bootstrap: configured email already exists with a different role."
    );
    return;
  }

  const created = await createAuthUserWithRole({
    name,
    email,
    password,
    emailVerified: true,
    role: "SUPER_ADMIN",
    status: "ACTIVE",
    permissions: [],
    createdBy: "SYSTEM_BOOTSTRAP",
  });

  await recordAuditLog({
    actorId: "SYSTEM_BOOTSTRAP",
    actorEmail: "system@smartpharma",
    actorRole: "SYSTEM",
    action: "SUPER_ADMIN_SEEDED",
    targetType: "USER",
    targetId: created.id,
    outcome: "SUCCESS",
    metadata: {
      email: created.email,
      role: created.role,
      source: "RUNTIME_BOOTSTRAP",
    },
  });
}

export async function ensureSuperAdminBootstrapped(): Promise<void> {
  if (!globalForBootstrap.__spnSuperAdminBootstrapPromise) {
    globalForBootstrap.__spnSuperAdminBootstrapPromise = runBootstrap().catch(
      (error) => {
        globalForBootstrap.__spnSuperAdminBootstrapPromise = undefined;
        console.error(
          "[auth:bootstrap] Super Admin bootstrap error:",
          error instanceof Error ? error.message : "unknown error"
        );
      }
    );
  }
  await globalForBootstrap.__spnSuperAdminBootstrapPromise;
}
