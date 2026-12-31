import { ObjectId } from "mongodb";
import crypto from "crypto";
import { getAuth } from "@/lib/auth/auth";
import { getMongoDb } from "@/lib/db/mongoose";
import {
  type AccountStatus,
  normalizeBranchIds,
  normalizePermissions,
  type Role,
} from "@/lib/auth/roles";

export interface PlatformUserRecord {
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
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

function getIdFilter(userId: string) {
  return ObjectId.isValid(userId)
    ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
    : { id: userId };
}

function mapUserDoc(doc: Record<string, unknown>): PlatformUserRecord {
  const idValue =
    typeof doc.id === "string" && doc.id
      ? doc.id
      : doc._id
        ? String(doc._id)
        : "";
  return {
    id: idValue,
    name: typeof doc.name === "string" ? doc.name : "",
    email: typeof doc.email === "string" ? doc.email : "",
    emailVerified: Boolean(doc.emailVerified),
    role: (typeof doc.role === "string" ? doc.role : "STAFF") as Role,
    status: (typeof doc.status === "string"
      ? doc.status
      : "ACTIVE") as AccountStatus,
    phone: typeof doc.phone === "string" ? doc.phone : undefined,
    organizationId:
      typeof doc.organizationId === "string" ? doc.organizationId : undefined,
    branchIds: normalizeBranchIds(doc.branchIds),
    permissions: normalizePermissions(doc.permissions),
    createdBy: typeof doc.createdBy === "string" ? doc.createdBy : undefined,
    createdAt:
      doc.createdAt instanceof Date ? doc.createdAt.toISOString() : undefined,
    updatedAt:
      doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : undefined,
  };
}

export async function findAuthUserByEmail(
  email: string
): Promise<PlatformUserRecord | null> {
  const { db } = await getMongoDb();
  const doc = await db
    .collection("user")
    .findOne({ email: email.trim().toLowerCase() });
  return doc ? mapUserDoc(doc as Record<string, unknown>) : null;
}

export async function findAuthUserById(
  userId: string
): Promise<PlatformUserRecord | null> {
  const { db } = await getMongoDb();
  const doc = await db.collection("user").findOne(getIdFilter(userId));
  return doc ? mapUserDoc(doc as Record<string, unknown>) : null;
}

export async function listPlatformUsers(): Promise<PlatformUserRecord[]> {
  const { db } = await getMongoDb();
  const docs = await db
    .collection("user")
    .find({ role: { $in: ["SUPER_ADMIN", "ADMIN"] } })
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map((d) => mapUserDoc(d as Record<string, unknown>));
}

export async function countUsersByFilter(
  filter: Record<string, unknown>
): Promise<number> {
  const { db } = await getMongoDb();
  return db.collection("user").countDocuments(filter);
}

/**
 * Creates a user through Better Auth's internal adapter + password hasher.
 * If no plaintext password is provided (invitation flow), generates a
 * high-entropy random secret that is never exposed or emailed.
 */
export async function createAuthUserWithRole(input: {
  name: string;
  email: string;
  password?: string;
  emailVerified: boolean;
  role: Role;
  status: AccountStatus;
  phone?: string;
  organizationId?: string;
  branchIds?: string[];
  permissions?: string[];
  createdBy?: string;
}): Promise<PlatformUserRecord> {
  const auth = await getAuth();
  const ctx = await auth.$context;
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = await findAuthUserByEmail(normalizedEmail);
  if (existing) {
    throw new Error("A user account with this email already exists.");
  }

  const createdUser = await ctx.internalAdapter.createUser(
    {
      name: input.name.trim(),
      email: normalizedEmail,
      emailVerified: input.emailVerified,
      role: input.role,
      status: input.status,
      phone: input.phone?.trim(),
      organizationId: input.organizationId,
      branchIds: input.branchIds ?? [],
      permissions: input.permissions ?? [],
      createdBy: input.createdBy,
    },
    { method: "admin" }
  );

  const userId = createdUser.id;
  const secretPassword =
    input.password ?? crypto.randomBytes(32).toString("base64url");
  const hashedPassword = await ctx.password.hash(secretPassword);

  await ctx.internalAdapter.createAccount({
    userId,
    accountId: userId,
    providerId: "credential",
    password: hashedPassword,
  });

  const record = await findAuthUserById(userId);
  if (!record) {
    throw new Error("Failed to load newly created user account.");
  }
  return record;
}

export async function setAuthUserPasswordAndActivate(
  userId: string,
  plainPassword: string
): Promise<void> {
  const auth = await getAuth();
  const ctx = await auth.$context;
  const hashedPassword = await ctx.password.hash(plainPassword);

  const account = await ctx.internalAdapter.findCredentialAccount(userId);

  if (account) {
    await ctx.internalAdapter.updatePassword(userId, hashedPassword);
  } else {
    await ctx.internalAdapter.createAccount({
      userId,
      accountId: userId,
      providerId: "credential",
      password: hashedPassword,
    });
  }

  const { db } = await getMongoDb();
  await db.collection("user").updateOne(getIdFilter(userId), {
    $set: {
      status: "ACTIVE",
      emailVerified: true,
      updatedAt: new Date(),
    },
  });
}

export async function updateAuthUserFields(
  userId: string,
  updates: {
    name?: string;
    phone?: string;
    permissions?: string[];
    status?: AccountStatus;
    organizationId?: string;
    branchIds?: string[];
  }
): Promise<PlatformUserRecord | null> {
  const { db } = await getMongoDb();
  const $set: Record<string, unknown> = { updatedAt: new Date() };

  if (updates.name !== undefined) $set.name = updates.name.trim();
  if (updates.phone !== undefined) $set.phone = updates.phone.trim();
  if (updates.permissions !== undefined) $set.permissions = updates.permissions;
  if (updates.status !== undefined) $set.status = updates.status;
  if (updates.organizationId !== undefined)
    $set.organizationId = updates.organizationId;
  if (updates.branchIds !== undefined) $set.branchIds = updates.branchIds;

  await db.collection("user").updateOne(getIdFilter(userId), { $set });

  // Immediately revoke active sessions when an account is suspended
  if (updates.status === "SUSPENDED") {
    const auth = await getAuth();
    const ctx = await auth.$context;
    await ctx.internalAdapter.deleteUserSessions(userId);
  }

  return findAuthUserById(userId);
}

export async function deleteAuthUserRecord(userId: string): Promise<void> {
  const auth = await getAuth();
  const ctx = await auth.$context;
  await ctx.internalAdapter.deleteUserSessions(userId);
  await ctx.internalAdapter.deleteAccounts(userId);
  await ctx.internalAdapter.deleteUser(userId);
}

export async function revokeAllUserSessionsByOrg(
  organizationId: string
): Promise<void> {
  const { db } = await getMongoDb();
  const users = await db
    .collection("user")
    .find({ organizationId }, { projection: { _id: 1, id: 1 } })
    .toArray();

  const auth = await getAuth();
  const ctx = await auth.$context;

  for (const user of users) {
    const uid =
      typeof user.id === "string" && user.id ? user.id : String(user._id);
    await ctx.internalAdapter.deleteUserSessions(uid);
  }
}
