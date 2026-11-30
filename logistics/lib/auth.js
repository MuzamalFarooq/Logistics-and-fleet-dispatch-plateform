import { PrismaAdapter } from "@next-auth/prisma-adapter";
import EmailProvider from "next-auth/providers/email";
import { prisma } from "@/lib/prisma";
import { sendSignInEmail } from "@/lib/email";

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "database",
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    EmailProvider({
      from: process.env.AUTH_EMAIL_FROM || "no-reply@example.com",
      maxAge: 15 * 60,
      async sendVerificationRequest({ identifier, url }) {
        await sendSignInEmail({ email: identifier, url });
      },
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.platformRole = user.platformRole;
      }

      return session;
    },
  },
};
