import mongoose from "mongoose";
import { ObjectId } from "mongodb";
import { connectToDatabase, getMongoDb } from "@/lib/db/mongoose";
import { handleGuardError, requireApiSuperAdmin } from "@/lib/auth/guards";
import {
  findAuthUserById,
  revokeAllUserSessionsByOrg,
  updateAuthUserFields,
} from "@/lib/auth/user-store";
import { updateOrgAdminSchema } from "@/lib/validations/admin";
import { extractRequestMeta, recordAuditLog } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { Organization } from "@/models/Organization";
import { Branch } from "@/models/Branch";
import { Subscription } from "@/models/Subscription";
import { Invitation } from "@/models/Invitation";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiSuperAdmin(request);
    const { id } = await context.params;
    const target = await findAuthUserById(id);

    if (!target) {
      return Response.json(
        { error: "Organisation Admin account not found." },
        { status: 404 }
      );
    }

    if (target.role !== "ORGANIZATION_ADMIN") {
      return Response.json(
        { error: "Target user is not an Organisation Admin account." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    let org = null;
    let branchCount = 0;
    let staffCount = 0;
    let subscription = null;

    if (target.organizationId && mongoose.Types.ObjectId.isValid(target.organizationId)) {
      const orgOid = new mongoose.Types.ObjectId(target.organizationId);
      const { db } = await getMongoDb();
      const [orgDoc, bCount, sCount, subDoc] = await Promise.all([
        Organization.findById(orgOid).lean(),
        Branch.countDocuments({ organizationId: orgOid }),
        db.collection("user").countDocuments({
          organizationId: target.organizationId,
          role: { $in: ["BRANCH_MANAGER", "STAFF"] },
        }),
        Subscription.findOne({ organizationId: orgOid }).lean(),
      ]);
      org = orgDoc;
      branchCount = bCount;
      staffCount = sCount;
      subscription = subDoc;
    }

    return Response.json({
      admin: {
        id: target.id,
        name: target.name,
        email: target.email,
        emailVerified: target.emailVerified,
        role: target.role,
        status: target.status,
        displayStatus:
          target.status === "SUSPENDED" && target.blockReason?.trim()
            ? "BLOCKED"
            : target.status,
        phone: target.phone ?? "",
        organizationId: target.organizationId ?? null,
        blockReason: target.blockReason ?? null,
        blockedAt: target.blockedAt ?? null,
        blockedByEmail: target.blockedByEmail ?? null,
        unblockedAt: target.unblockedAt ?? null,
        unblockedByEmail: target.unblockedByEmail ?? null,
        createdAt: target.createdAt ?? null,
        updatedAt: target.updatedAt ?? null,
      },
      organization: org
        ? {
            id: String(org._id),
            companyName: org.companyName,
            slug: org.slug,
            businessEmail: org.businessEmail,
            phone: org.phone,
            gstNumber: org.gstNumber ?? "",
            address: org.address,
            status: org.status,
            branchCount,
            staffCount,
            subscription: subscription
              ? {
                  plan: subscription.plan,
                  status: subscription.status,
                  billingCycle: subscription.billingCycle,
                }
              : null,
          }
        : null,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireApiSuperAdmin(request);
    const ip = getClientIp(request);
    const rl = checkRateLimit(
      `org-admin:edit:${session.user.id}:${ip}`,
      30,
      60_000
    );
    if (!rl.allowed) return rateLimitResponse(rl.resetAt);

    const { id } = await context.params;
    const target = await findAuthUserById(id);

    if (!target) {
      return Response.json(
        { error: "Organisation Admin account not found." },
        { status: 404 }
      );
    }

    if (target.role === "SUPER_ADMIN") {
      return Response.json(
        { error: "Super Admin account cannot be modified here." },
        { status: 403 }
      );
    }

    if (target.role !== "ORGANIZATION_ADMIN") {
      return Response.json(
        { error: "Target user is not an Organisation Admin account." },
        { status: 400 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = updateOrgAdminSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    await connectToDatabase();
    const { db } = await getMongoDb();

    // Load linked organization (validate ownership link)
    const org =
      target.organizationId &&
      mongoose.Types.ObjectId.isValid(target.organizationId)
        ? await Organization.findById(target.organizationId)
        : null;

    // Validate email uniqueness if changed
    if (data.email && data.email !== target.email.toLowerCase()) {
      const idExclusions: Record<string, unknown>[] = [{ id: { $ne: target.id } }];
      if (ObjectId.isValid(target.id)) {
        idExclusions.push({ _id: { $ne: new ObjectId(target.id) } });
      }
      const existingEmail = await db.collection("user").findOne({
        email: data.email,
        $and: idExclusions,
      });
      if (existingEmail) {
        return Response.json(
          { error: "Another account with this email address already exists." },
          { status: 409 }
        );
      }
    }

    // Validate GST uniqueness if changed
    const normalizedGst =
      data.gstNumber !== undefined ? data.gstNumber.trim().toUpperCase() : undefined;
    if (org && normalizedGst && normalizedGst !== (org.gstNumber ?? "")) {
      const existingGst = await Organization.findOne({
        gstNumber: normalizedGst,
        _id: { $ne: org._id },
      }).lean();
      if (existingGst) {
        return Response.json(
          { error: "Another organisation is already registered with this GST number." },
          { status: 409 }
        );
      }
    }

    // Enforce password setup before marking an unverified user ACTIVE
    if (data.status === "ACTIVE" && !target.emailVerified) {
      return Response.json(
        {
          error:
            "This admin has not completed password setup yet. Resend their invitation instead of setting status to Active.",
        },
        { status: 409 }
      );
    }

    const beforeState: Record<string, unknown> = {
      name: target.name,
      email: target.email,
      phone: target.phone ?? null,
      status: target.status,
      ...(org
        ? {
            companyName: org.companyName,
            businessEmail: org.businessEmail,
            orgPhone: org.phone,
            gstNumber: org.gstNumber ?? null,
            orgStatus: org.status,
            address: org.address,
          }
        : {}),
    };

    // Update user record
    const userUpdates: Parameters<typeof updateAuthUserFields>[1] = {};
    if (data.fullName !== undefined) userUpdates.name = data.fullName;
    if (data.email !== undefined) userUpdates.email = data.email;
    if (data.phone !== undefined) userUpdates.phone = data.phone;
    if (data.status !== undefined) {
      userUpdates.status = data.status;
      if (data.status === "ACTIVE") {
        userUpdates.blockReason = null;
        userUpdates.blockedAt = null;
        userUpdates.blockedBy = null;
        userUpdates.blockedByEmail = null;
        userUpdates.unblockedAt = new Date();
        userUpdates.unblockedBy = session.user.id;
        userUpdates.unblockedByEmail = session.user.email;
      }
    }

    const updatedUser =
      Object.keys(userUpdates).length > 0
        ? await updateAuthUserFields(target.id, userUpdates)
        : target;

    // Keep Organization record consistent with Admin updates
    let orgModified = false;
    if (org) {
      if (data.fullName !== undefined && org.owner.fullName !== data.fullName) {
        org.owner.fullName = data.fullName;
        orgModified = true;
      }
      if (data.email !== undefined && org.owner.email !== data.email) {
        org.owner.email = data.email;
        orgModified = true;
      }
      if (data.phone !== undefined && org.owner.phone !== data.phone) {
        org.owner.phone = data.phone;
        orgModified = true;
      }
      if (data.companyName !== undefined && org.companyName !== data.companyName) {
        org.companyName = data.companyName;
        orgModified = true;
      }
      if (
        data.businessEmail !== undefined &&
        org.businessEmail !== data.businessEmail
      ) {
        org.businessEmail = data.businessEmail;
        orgModified = true;
      }
      if (data.orgPhone !== undefined && org.phone !== data.orgPhone) {
        org.phone = data.orgPhone;
        orgModified = true;
      }
      if (normalizedGst !== undefined) {
        const nextGst = normalizedGst || undefined;
        if (org.gstNumber !== nextGst) {
          org.gstNumber = nextGst;
          orgModified = true;
        }
      }
      if (data.address !== undefined) {
        org.address = {
          line1: data.address.line1,
          line2: data.address.line2 || undefined,
          city: data.address.city,
          state: data.address.state,
          pincode: data.address.pincode,
          country: data.address.country || "India",
        };
        orgModified = true;
      }
      if (data.orgStatus !== undefined && org.status !== data.orgStatus) {
        org.status = data.orgStatus;
        orgModified = true;
      }

      if (orgModified) {
        await org.save();
      }

      if (data.orgStatus === "SUSPENDED") {
        await revokeAllUserSessionsByOrg(String(org._id));
      }

      // Sync pending invitation email if admin email changed before setup
      if (data.email && data.email !== target.email.toLowerCase()) {
        await Invitation.updateMany(
          {
            userId: target.id,
            status: "PENDING",
          },
          { $set: { email: data.email } }
        );
      }
    }

    const afterState: Record<string, unknown> = {
      name: updatedUser?.name ?? target.name,
      email: updatedUser?.email ?? target.email,
      phone: updatedUser?.phone ?? null,
      status: updatedUser?.status ?? target.status,
      ...(org
        ? {
            companyName: org.companyName,
            businessEmail: org.businessEmail,
            orgPhone: org.phone,
            gstNumber: org.gstNumber ?? null,
            orgStatus: org.status,
            address: org.address,
          }
        : {}),
    };

    const meta = extractRequestMeta(request);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: "ORG_ADMIN_UPDATED",
      targetType: "USER",
      targetId: target.id,
      organizationId: target.organizationId,
      outcome: "SUCCESS",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        superAdminId: session.user.id,
        targetAdminId: target.id,
        targetEmail: updatedUser?.email ?? target.email,
        organizationName: org?.companyName ?? null,
        before: beforeState,
        after: afterState,
      },
    });

    return Response.json({
      success: true,
      admin: updatedUser,
      organization: org
        ? {
            id: String(org._id),
            companyName: org.companyName,
            businessEmail: org.businessEmail,
            phone: org.phone,
            gstNumber: org.gstNumber ?? null,
            address: org.address,
            status: org.status,
          }
        : null,
    });
  } catch (error) {
    return handleGuardError(error);
  }
}
