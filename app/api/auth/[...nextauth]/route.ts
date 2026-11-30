/**
 * Auth.js route handler
 *
 * WHY: Auth.js requires a catch-all route at /api/auth/[...nextauth]
 * to handle all authentication flows:
 * - GET /api/auth/signin — sign in page redirect
 * - POST /api/auth/signin/credentials — credentials login
 * - GET /api/auth/signout — sign out
 * - GET /api/auth/session — current session
 * - GET /api/auth/csrf — CSRF token
 */

import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
