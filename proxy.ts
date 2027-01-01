import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Next.js 16 Proxy — optimistic session-cookie presence check only.
 * Authoritative DB-backed session, role, status, and tenant/branch checks
 * ALWAYS execute in Server Components and API Route Handlers via lib/auth/guards.ts.
 *
 * NOTE: We intentionally do NOT redirect away from /login or /super-admin/login
 * in proxy.ts because proxy.ts cannot verify whether a cookie represents an
 * active (non-expired, non-revoked) session in MongoDB; doing so causes redirect
 * loops on stale cookies. That check runs in the Server Components instead.
 */
export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const { pathname } = request.nextUrl;

  if (!sessionCookie && pathname.startsWith("/super-admin/dashboard")) {
    const loginUrl = new URL("/super-admin/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (
    !sessionCookie &&
    (pathname.startsWith("/admin/dashboard") ||
      pathname.startsWith("/staff/dashboard") ||
      pathname.startsWith("/org/dashboard"))
  ) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/super-admin/dashboard/:path*",
    "/admin/dashboard/:path*",
    "/staff/dashboard/:path*",
    "/org/dashboard/:path*",
  ],
};
