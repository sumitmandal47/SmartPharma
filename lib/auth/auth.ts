import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins/admin";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";
import { APIError } from "better-auth/api";
import { ObjectId } from "mongodb";
import { getMongoDb } from "@/lib/db/mongoose";
import { getServerEnv } from "@/lib/env";
import { isStaffRole, isTenantRole } from "@/lib/auth/roles";

export type AuthInstance = ReturnType<typeof createAuthInstance>;

// Strict RBAC for Better Auth's admin plugin:
// Only SUPER_ADMIN can impersonate (and NEVER other admins/super admins).
// All user management mutations go through our audited /api/admin/* endpoints.
const platformAc = createAccessControl(defaultStatements);
const adminPluginRoles = {
  SUPER_ADMIN: platformAc.newRole({
    user: ["impersonate"],
    session: [],
  }),
  ADMIN: platformAc.newRole({ user: [], session: [] }),
  ORGANIZATION_ADMIN: platformAc.newRole({ user: [], session: [] }),
  BRANCH_MANAGER: platformAc.newRole({ user: [], session: [] }),
  PHARMACIST: platformAc.newRole({ user: [], session: [] }),
  SALES_STAFF: platformAc.newRole({ user: [], session: [] }),
  STAFF: platformAc.newRole({ user: [], session: [] }),
};

function createAuthInstance(
  db: Awaited<ReturnType<typeof getMongoDb>>["db"],
  client: Awaited<ReturnType<typeof getMongoDb>>["client"]
) {
  const env = getServerEnv();
  const isProd = process.env.NODE_ENV === "production";

  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: [env.BETTER_AUTH_URL],
    database: mongodbAdapter(db, {
      client,
    }),
    emailAndPassword: {
      enabled: true,
      // Platform-owned SaaS: public self-signup is disabled.
      // Accounts are created only via seed script or authorized invitations.
      disableSignUp: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      requireEmailVerification: false,
      autoSignIn: false,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "STAFF",
          input: false,
        },
        status: {
          type: "string",
          required: false,
          defaultValue: "ACTIVE",
          input: false,
        },
        phone: {
          type: "string",
          required: false,
          input: false,
        },
        organizationId: {
          type: "string",
          required: false,
          input: false,
        },
        branchIds: {
          type: "string[]",
          required: false,
          defaultValue: [],
          input: false,
        },
        permissions: {
          type: "string[]",
          required: false,
          defaultValue: [],
          input: false,
        },
        createdBy: {
          type: "string",
          required: false,
          input: false,
        },
        blockReason: {
          type: "string",
          required: false,
          input: false,
        },
        blockedAt: {
          type: "date",
          required: false,
          input: false,
        },
        blockedBy: {
          type: "string",
          required: false,
          input: false,
        },
        blockedByEmail: {
          type: "string",
          required: false,
          input: false,
        },
        unblockedAt: {
          type: "date",
          required: false,
          input: false,
        },
        unblockedBy: {
          type: "string",
          required: false,
          input: false,
        },
        unblockedByEmail: {
          type: "string",
          required: false,
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh daily
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5, // 5 min cache (sensitive routes still check DB)
      },
    },
    advanced: {
      useSecureCookies: isProd,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd,
        path: "/",
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const userCollection = db.collection("user");
            const lookupQuery = ObjectId.isValid(session.userId)
              ? { $or: [{ _id: new ObjectId(session.userId) }, { id: session.userId }] }
              : { id: session.userId };

            const userDoc = await userCollection.findOne(lookupQuery, {
              projection: { status: 1, role: 1, organizationId: 1, blockReason: 1 },
            });

            if (!userDoc) {
              throw new APIError("UNAUTHORIZED", {
                message: "Account not found.",
              });
            }

            if (
              userDoc.status === "PENDING_INVITATION" ||
              userDoc.status === "INVITED"
            ) {
              throw new APIError("FORBIDDEN", {
                message:
                  "Please complete your password setup using your invitation link before signing in.",
              });
            }

            if (userDoc.status === "INACTIVE") {
              throw new APIError("FORBIDDEN", {
                message:
                  "Your account has been deactivated. Please contact your Organisation Admin.",
              });
            }

            if (userDoc.status === "BLOCKED" || userDoc.status === "SUSPENDED") {
              throw new APIError("FORBIDDEN", {
                message:
                  typeof userDoc.blockReason === "string" &&
                  userDoc.blockReason.trim()
                    ? "Your account has been blocked. Please contact your administrator."
                    : "Your account has been suspended. Please contact your administrator.",
              });
            }

            // Enforce organization suspension at login for tenant users
            if (isTenantRole(userDoc.role) && typeof userDoc.organizationId === "string") {
              const orgCollection = db.collection("organizations");
              const orgQuery = ObjectId.isValid(userDoc.organizationId)
                ? { _id: new ObjectId(userDoc.organizationId) }
                : null;
              if (orgQuery) {
                const orgDoc = await orgCollection.findOne(orgQuery, {
                  projection: { status: 1 },
                });
                if (!orgDoc) {
                  throw new APIError("FORBIDDEN", {
                    message: "Assigned organization was not found.",
                  });
                }
                if (orgDoc.status === "SUSPENDED") {
                  throw new APIError("FORBIDDEN", {
                    message:
                      "Your organization account is suspended. Please contact support.",
                  });
                }

                // Enforce active membership & branch assignment for staff roles
                if (isStaffRole(userDoc.role)) {
                  const membership = await db
                    .collection("organisation_memberships")
                    .findOne(
                      {
                        userId: session.userId,
                        organisationId: new ObjectId(userDoc.organizationId),
                      },
                      { projection: { status: 1, branchId: 1 } }
                    );

                  if (membership) {
                    if (membership.status === "INVITED") {
                      throw new APIError("FORBIDDEN", {
                        message:
                          "Please complete your password setup using your invitation link before signing in.",
                      });
                    }
                    if (membership.status === "INACTIVE") {
                      throw new APIError("FORBIDDEN", {
                        message:
                          "Your staff account is inactive. Please contact your Organisation Admin.",
                      });
                    }
                    if (membership.status === "BLOCKED") {
                      throw new APIError("FORBIDDEN", {
                        message:
                          "Your staff account has been blocked. Please contact your Organisation Admin.",
                      });
                    }
                    if (membership.branchId) {
                      const branch = await db.collection("branches").findOne(
                        {
                          _id: membership.branchId,
                          organizationId: new ObjectId(userDoc.organizationId),
                        },
                        { projection: { status: 1 } }
                      );
                      if (!branch || branch.status !== "ACTIVE") {
                        throw new APIError("FORBIDDEN", {
                          message:
                            "Your assigned branch is unavailable or inactive. Please contact your Organisation Admin.",
                        });
                      }
                    }
                  }
                }
              }
            }

            return { data: session };
          },
        },
      },
    },
    // nextCookies() must remain the last plugin in this array
    plugins: [
      admin({
        ac: platformAc,
        roles: adminPluginRoles,
        defaultRole: "STAFF",
        adminRoles: ["SUPER_ADMIN", "ADMIN"],
        allowImpersonatingAdmins: false,
        impersonationSessionDuration: 60 * 60, // 1 hour
        bannedUserMessage:
          "Your account has been blocked. Please contact the platform administrator.",
      }),
      nextCookies(),
    ],
  });
}

const globalForAuth = globalThis as unknown as {
  __spnAuthPromise?: Promise<AuthInstance>;
};

/**
 * Returns the lazily initialized Better Auth singleton sharing Mongoose's MongoClient.
 * Lazy init prevents build-time crashes during static route prerendering.
 */
export async function getAuth(): Promise<AuthInstance> {
  if (!globalForAuth.__spnAuthPromise) {
    globalForAuth.__spnAuthPromise = getMongoDb()
      .then(({ db, client }) => createAuthInstance(db, client))
      .catch((error) => {
        globalForAuth.__spnAuthPromise = undefined;
        throw error;
      });
  }
  return globalForAuth.__spnAuthPromise;
}
