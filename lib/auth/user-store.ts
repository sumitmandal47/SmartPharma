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
  blockReason?: string;
  blockedAt?: string;
  blockedBy?: string;
  blockedByEmail?: string;
  unblockedAt?: string;
  unblockedBy?: string;
  unblockedByEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

function getIdFilter(userId: string) {
  return ObjectId.isValid(userId)
    ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
    : { id: userId };
}

function toIsoString(value: unknown): string | undefined {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value.trim()) return value;
  return undefined;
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
    blockReason:
      typeof doc.blockReason === "string" ? doc.blockReason : undefined,
    blockedAt: toIsoString(doc.blockedAt),
    blockedBy: typeof doc.blockedBy === "string" ? doc.blockedBy : undefined,
    blockedByEmail:
      typeof doc.blockedByEmail === "string" ? doc.blockedByEmail : undefined,
    unblockedAt: toIsoString(doc.unblockedAt),
    unblockedBy:
      typeof doc.unblockedBy === "string" ? doc.unblockedBy : undefined,
    unblockedByEmail:
      typeof doc.unblockedByEmail === "string"
        ? doc.unblockedByEmail
        : undefined,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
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

export async function listOrganizationAdminUsers(): Promise<
  PlatformUserRecord[]
> {
  const { db } = await getMongoDb();
  const docs = await db
    .collection("user")
    .find({ role: "ORGANIZATION_ADMIN" })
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
    email?: string;
    phone?: string;
    role?: Role;
    permissions?: string[];
    status?: AccountStatus;
    organizationId?: string;
    branchIds?: string[];
    blockReason?: string | null;
    blockedAt?: Date | null;
    blockedBy?: string | null;
    blockedByEmail?: string | null;
    unblockedAt?: Date | null;
    unblockedBy?: string | null;
    unblockedByEmail?: string | null;
  }
): Promise<PlatformUserRecord | null> {
  const { db } = await getMongoDb();
  const $set: Record<string, unknown> = { updatedAt: new Date() };
  const $unset: Record<string, 1> = {};

  if (updates.name !== undefined) $set.name = updates.name.trim();
  if (updates.email !== undefined) $set.email = updates.email.trim().toLowerCase();
  if (updates.phone !== undefined) $set.phone = updates.phone.trim();
  if (updates.role !== undefined) $set.role = updates.role;
  if (updates.permissions !== undefined) $set.permissions = updates.permissions;
  if (updates.status !== undefined) $set.status = updates.status;
  if (updates.organizationId !== undefined)
    $set.organizationId = updates.organizationId;
  if (updates.branchIds !== undefined) $set.branchIds = updates.branchIds;

  const metaFields = [
    "blockReason",
    "blockedAt",
    "blockedBy",
    "blockedByEmail",
    "unblockedAt",
    "unblockedBy",
    "unblockedByEmail",
  ] as const;

  for (const field of metaFields) {
    if (updates[field] === null) {
      $unset[field] = 1;
    } else if (updates[field] !== undefined) {
      $set[field] = updates[field];
    }
  }

  const updateDoc: Record<string, unknown> = { $set };
  if (Object.keys($unset).length > 0) {
    updateDoc.$unset = $unset;
  }

  await db.collection("user").updateOne(getIdFilter(userId), updateDoc);

  if (
    updates.status === "SUSPENDED" ||
    updates.status === "BLOCKED" ||
    updates.status === "INACTIVE"
  ) {
    const auth = await getAuth();
    const ctx = await auth.$context;
    await ctx.internalAdapter.deleteUserSessions(userId);
  }

  return findAuthUserById(userId);
}

export async function revokeUserSessions(userId: string): Promise<void> {
  const auth = await getAuth();
  const ctx = await auth.$context;
  await ctx.internalAdapter.deleteUserSessions(userId);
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
