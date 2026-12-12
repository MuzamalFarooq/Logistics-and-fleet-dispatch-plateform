import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const isApiRoute = pathname.startsWith("/api/");
  const isSuperAdminRoute =
    pathname.startsWith("/super-admin") || pathname.startsWith("/api/super-admin");
  const isRiderRoute =
    pathname.startsWith("/rider") || pathname.startsWith("/api/rider");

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

  if (isSuperAdminRoute && !isPlatformAdminRole(token.platformRole)) {
    if (isApiRoute) {
      return NextResponse.json(
        { error: "Super Admin access is required." },
        { status: 403 },
      );
    }

    return NextResponse.next();
  }

  if (isRiderRoute && isPlatformAdminRole(token.platformRole)) {
    if (isApiRoute) {
      return NextResponse.json(
        { error: "Super Admin accounts cannot access Rider portal APIs." },
        { status: 403 },
      );
    }

    return NextResponse.redirect(new URL("/super-admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/super-admin/:path*",
    "/api/super-admin/:path*",
    "/rider/:path*",
    "/api/rider/:path*",
    "/dispatch/:path*",
    "/api/workspace/:path*",
  ],
};
