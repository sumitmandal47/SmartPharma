import { getServerSession } from "@/lib/auth/guards";
import {
  getDefaultRedirectForRole,
  getLoginPathForRole,
} from "@/lib/auth/roles";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(request.headers);
    if (!session) {
      return Response.json({ authenticated: false, user: null }, { status: 401 });
    }

    return Response.json({
      authenticated: true,
      impersonatedBy: session.impersonatedBy ?? null,
      impersonator: session.impersonator ?? null,
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
        status: session.user.status,
        organizationId: session.user.organizationId ?? null,
        branchId: session.user.branchId ?? null,
        membershipId: session.user.membershipId ?? null,
        branchIds: session.user.branchIds,
        permissions: session.user.permissions,
        redirectTo: getDefaultRedirectForRole(session.user.role),
        loginPath: getLoginPathForRole(session.user.role),
      },
    });
  } catch (error) {
    console.error(
      "[api/auth/me] Error:",
      error instanceof Error ? error.message : "unknown error"
    );
    return Response.json({ error: "Failed to verify session." }, { status: 500 });
  }
}
