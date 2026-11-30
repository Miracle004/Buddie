import type { NextAuthConfig } from "next-auth";

/**
 * Edge-compatible NextAuth configuration
 *
 * WHY separate auth.config.ts:
 * Middleware runs on Edge Runtime where Node.js libraries (bcryptjs, Prisma)
 * cannot run. By defining providers: [] and lightweight callbacks here,
 * middleware can inspect session tokens without importing database drivers.
 */
export const authConfig: NextAuthConfig = {
  // WHY trustHost: true
  // Appwrite (and any reverse proxy / container hosting) sits behind an HTTPS router.
  // In production, NextAuth rejects requests with "UntrustedHost" unless trustHost
  // is enabled or AUTH_TRUST_HOST=true is set in environment variables.
  trustHost: true,
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublic =
        nextUrl.pathname === "/" ||
        nextUrl.pathname.startsWith("/login") ||
        nextUrl.pathname.startsWith("/register") ||
        nextUrl.pathname.startsWith("/api/auth") ||
        nextUrl.pathname.startsWith("/api/health");

      if (!isLoggedIn && !isPublic) {
        return false; // Redirects to signIn page
      }

      if (isLoggedIn && (nextUrl.pathname === "/login" || nextUrl.pathname === "/register")) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  providers: [], // Providers added in auth.ts with Node.js dependencies
};
