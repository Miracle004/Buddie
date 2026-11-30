import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

/**
 * Next.js Proxy (Route Protection)
 *
 * WHY this file is named "proxy.ts" (not "middleware.ts"):
 * Next.js 16 renamed the middleware convention from `middleware.ts` to
 * `proxy.ts`. The old name still works but logs a build warning.
 *
 * WHY Edge-compatible authConfig (not the full auth.ts):
 * This runs on the Edge runtime (Vercel/Cloudflare/Node edge) on every
 * request. The full auth.ts imports PrismaAdapter and bcrypt — both are
 * Node.js-only. authConfig has only the route/redirect logic, no DB calls.
 */
export default NextAuth(authConfig).auth;

export const config = {
  // WHY this matcher:
  // Excludes Next.js internals (_next/static, _next/image) and static files
  // (favicon, images, fonts) from auth checks. Everything else goes through
  // the auth handler, which redirects unauthenticated users to /login.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)" ],
};
