import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

/**
 * Next.js Middleware — Route Protection
 *
 * Runs on Edge runtime using edge-compatible authConfig.
 */
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
