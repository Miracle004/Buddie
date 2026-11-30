/**
 * Health check API route
 *
 * WHY: Docker uses this endpoint to verify the app is running and ready.
 * Also useful for Coolify's health checks and uptime monitoring.
 *
 * Returns 200 if the app AND database are reachable.
 * Returns 503 if the database is down (app can't serve correctly).
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic"; // WHY: Health checks must never be cached

export async function GET() {
  try {
    // Test DB connectivity with a cheap query
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json(
      {
        status: "ok",
        timestamp: new Date().toISOString(),
        db: "connected",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[health] DB connection failed:", error);

    return NextResponse.json(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        db: "disconnected",
      },
      { status: 503 }
    );
  }
}
