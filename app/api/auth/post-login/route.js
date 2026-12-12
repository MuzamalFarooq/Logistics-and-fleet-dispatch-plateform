import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isPlatformAdminRole } from "@/lib/super-admin-policy.mjs";

export async function GET(request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      platformRole: true,
      emailVerified: true,
      memberships: {
        take: 1,
        select: { organizationId: true },
      },
    },
  });

  if (!user || !user.emailVerified) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isPlatformAdminRole(user.platformRole)) {
    return NextResponse.redirect(new URL("/super-admin", request.url));
  }

  if (user.memberships.length > 0) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.redirect(new URL("/onboarding", request.url));
}
