import { PrismaAdapter } from "@next-auth/prisma-adapter";
import bcrypt from "bcryptjs";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { AuthRateLimitError, enforceAuthRateLimit } from "@/lib/auth-rate-limit";
import { loginSchema } from "@/lib/auth-validation.mjs";
import { normalizeEmail } from "@/lib/invitations.mjs";
import { prisma } from "@/lib/prisma";

const prismaAdapter = PrismaAdapter(prisma);

const adapter = {
  ...prismaAdapter,
  linkAccount(account) {
    return prismaAdapter.linkAccount({
      ...account,
      refresh_token: null,
      access_token: null,
      expires_at: null,
      token_type: null,
      scope: null,
      id_token: null,
      session_state: null,
    });
  },
};

export const authOptions = {
  adapter,
  secret: process.env.NEXTAUTH_SECRET,
  useSecureCookies: process.env.NODE_ENV === "production",
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        try {
          await enforceAuthRateLimit({
            headers: request?.headers,
            action: "login",
            identifier: parsed.data.email,
          });

          const user = await prisma.user.findUnique({
            where: { email: normalizeEmail(parsed.data.email) },
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              passwordHash: true,
              emailVerified: true,
            },
          });

          if (!user?.passwordHash) {
            return null;
          }

          const passwordMatches = await bcrypt.compare(
            parsed.data.password,
            user.passwordHash,
          );

          if (!passwordMatches || !user.emailVerified) {
            return null;
          }

          await prisma.user.updateMany({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          });

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
          };
        } catch (error) {
          if (error instanceof AuthRateLimitError) {
            return null;
          }

          console.error("Credential sign-in failed.", {
            errorName: error instanceof Error ? error.name : "UnknownError",
          });
          throw new Error("Authentication could not be completed.");
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      allowDangerousEmailAccountLinking: true,
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          emailVerified: profile.email_verified ? new Date() : null,
          image: profile.picture,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") {
        return true;
      }

      if (!user.email || profile?.email_verified !== true) {
        return false;
      }

      try {
        const now = new Date();
        const normalizedEmail = normalizeEmail(user.email);
        await prisma.user.updateMany({
          where: { email: normalizedEmail },
          data: { lastLoginAt: now },
        });
        await prisma.user.updateMany({
          where: { email: normalizedEmail, emailVerified: null },
          data: { emailVerified: now },
        });
      } catch (error) {
        console.error("Google email verification update failed.", {
          errorName: error instanceof Error ? error.name : "UnknownError",
        });
        throw new Error("Google sign-in could not be completed.");
      }

      return true;
    },
    async jwt({ token, user }) {
      const isFreshSignIn = Boolean(user?.id);

      if (isFreshSignIn) {
        token.sub = user.id;
        delete token.invalid;
      }

      if (!token.sub) {
        return token;
      }

      const currentUser = await prisma.user.findUnique({
        where: { id: token.sub },
        select: { platformRole: true, authVersion: true },
      });

      if (
        !currentUser ||
        (!isFreshSignIn &&
          token.authVersion !== undefined &&
          token.authVersion !== currentUser.authVersion)
      ) {
        return { ...token, invalid: true };
      }

      token.authVersion = currentUser.authVersion;
      token.platformRole = currentUser.platformRole;
      return token;
    },
    async session({ session, token }) {
      if (token.invalid || !session.user) {
        return null;
      }

      session.user.id = token.sub;
      session.user.platformRole = token.platformRole;
      return session;
    },
  },
};
