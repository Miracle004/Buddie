/**
 * Database singleton for Prisma Client
 *
 * WHY: Next.js in development mode uses hot-reloading which can create
 * multiple Prisma Client instances, exhausting database connections.
 * We store one instance on the global object to survive hot reloads.
 * In production (no hot reload), we simply instantiate once.
 */

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"] // Log SQL queries in dev for debugging
        : ["error"], // Only errors in production
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
