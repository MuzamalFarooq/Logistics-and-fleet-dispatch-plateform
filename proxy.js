import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const isApiRoute = pathname.startsWith("/api/super-admin");

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });

  if (pathname === "/login") {
    if (
      token?.sub &&
      !token.invalid &&
      isPlatformAdminRole(token.platformRole) &&
      !request.nextUrl.searchParams.has("error")
    ) {
      return NextResponse.redirect(new URL("/super-admin", request.url));
    }

    return NextResponse.next();
  }

  if (!token?.sub || token.invalid) {
    if (isApiRoute) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!isPlatformAdminRole(token.platformRole)) {
    if (isApiRoute) {
      return NextResponse.json(
        { error: "Super Admin access is required." },
        { status: 403 },
      );
    }

    // Server-side SuperAdminGuard performs full database verification and renders access denied.
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/super-admin/:path*", "/api/super-admin/:path*"],
};
