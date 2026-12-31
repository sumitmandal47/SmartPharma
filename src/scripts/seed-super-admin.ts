import { loadEnvConfig } from "@next/env";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { disconnectFromDatabase, getMongoDb } from "@/lib/db/mongoose";
import {
  createAuthUserWithRole,
  findAuthUserByEmail,
} from "@/lib/auth/user-store";
import { recordAuditLog } from "@/lib/audit";

// Load Next.js environment variables (.env.local, .env, etc.)
loadEnvConfig(process.cwd());

const seedEnvSchema = z.object({
  SUPER_ADMIN_NAME: z
    .string()
    .trim()
    .min(2, "SUPER_ADMIN_NAME must be at least 2 characters."),
  SUPER_ADMIN_EMAIL: z
    .string()
    .trim()
    .email("SUPER_ADMIN_EMAIL must be a valid email.")
    .toLowerCase(),
  SUPER_ADMIN_PASSWORD: z
    .string()
    .min(8, "SUPER_ADMIN_PASSWORD must be at least 8 characters."),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required."),
  BETTER_AUTH_SECRET: z
    .string()
    .min(16, "BETTER_AUTH_SECRET must be at least 16 characters."),
  BETTER_AUTH_URL: z.string().url("BETTER_AUTH_URL must be a valid URL."),
});

async function main() {
  const parsed = seedEnvSchema.safeParse({
    SUPER_ADMIN_NAME: process.env.SUPER_ADMIN_NAME,
    SUPER_ADMIN_EMAIL: process.env.SUPER_ADMIN_EMAIL,
    SUPER_ADMIN_PASSWORD: process.env.SUPER_ADMIN_PASSWORD,
    MONGODB_URI: process.env.MONGODB_URI,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  });

  if (!parsed.success) {
    console.error("Super Admin seed failed: invalid environment configuration.");
    for (const issue of parsed.error.issues) {
      // Never print credential values
      console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exitCode = 1;
    return;
  }

  const { SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } =
    parsed.data;

  try {
    console.log("Connecting to MongoDB...");
    const { db } = await getMongoDb();

    // Prevent duplicate SUPER_ADMIN accounts across the entire platform
    const existingSuperAdmin = await db.collection("user").findOne(
      { role: "SUPER_ADMIN" },
      {
        projection: {
          _id: 1,
          id: 1,
          name: 1,
          email: 1,
          role: 1,
          status: 1,
          emailVerified: 1,
        },
      }
    );

    if (existingSuperAdmin) {
      const existingId =
        typeof existingSuperAdmin.id === "string" && existingSuperAdmin.id
          ? existingSuperAdmin.id
          : String(existingSuperAdmin._id);

      const idCandidates: Array<string | ObjectId> = [existingId];
      if (ObjectId.isValid(existingId)) {
        idCandidates.push(new ObjectId(existingId));
      }

      const credentialAccount = await db.collection("account").findOne(
        {
          providerId: "credential",
          userId: { $in: idCandidates },
        },
        { projection: { _id: 1 } }
      );

      console.log("Super Admin account already exists — no duplicate created.");
      console.log(`  Email          : ${String(existingSuperAdmin.email)}`);
      console.log(`  Role           : ${String(existingSuperAdmin.role)}`);
      console.log(`  Status         : ${String(existingSuperAdmin.status ?? "ACTIVE")}`);
      console.log(`  Email Verified : ${existingSuperAdmin.emailVerified ? "yes" : "no"}`);
      console.log(`  Auth Record    : ${credentialAccount ? "verified" : "missing"}`);

      if (!credentialAccount) {
        console.error(
          "Warning: Better Auth credential account record is missing for the existing Super Admin."
        );
        process.exitCode = 1;
      }
      return;
    }

    // Guard against email collision with an existing non-Super-Admin account
    const existingByEmail = await findAuthUserByEmail(SUPER_ADMIN_EMAIL);
    if (existingByEmail) {
      console.error(
        `Cannot seed Super Admin: an account with email ${SUPER_ADMIN_EMAIL} already exists with role ${existingByEmail.role}.`
      );
      process.exitCode = 1;
      return;
    }

    // Create Super Admin via Better Auth internalAdapter & password hasher
    const created = await createAuthUserWithRole({
      name: SUPER_ADMIN_NAME,
      email: SUPER_ADMIN_EMAIL,
      password: SUPER_ADMIN_PASSWORD,
      emailVerified: true,
      role: "SUPER_ADMIN",
      status: "ACTIVE",
      permissions: [],
      createdBy: "SYSTEM_SEED",
    });

    await recordAuditLog({
      actorId: "SYSTEM_SEED",
      actorEmail: "system@smartpharma",
      actorRole: "SYSTEM",
      action: "SUPER_ADMIN_SEEDED",
      targetType: "USER",
      targetId: created.id,
      outcome: "SUCCESS",
      metadata: {
        email: created.email,
        role: created.role,
      },
    });

    console.log("Super Admin account created and verified successfully.");
    console.log(`  Name  : ${created.name}`);
    console.log(`  Email : ${created.email}`);
    console.log(`  Role  : ${created.role}`);
    console.log("  Status: ACTIVE (emailVerified: true)");
    console.log("  Login : /super-admin/login");
  } catch (error) {
    console.error(
      "Super Admin seed failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    process.exitCode = 1;
  } finally {
    await disconnectFromDatabase();
  }
}

main();
