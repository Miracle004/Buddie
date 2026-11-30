/**
 * Prisma seed script — run with: npm run db:seed
 *
 * Seeds default categories for ALL existing users who have no categories yet.
 * Safe to run multiple times (idempotent).
 */

import { PrismaClient } from "@prisma/client";
import { DEFAULT_CATEGORIES } from "../lib/constants/categories";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding default categories...");

  // Find all users who have no categories yet
  const users = await prisma.user.findMany({
    where: {
      categories: { none: {} },
    },
    select: { id: true, email: true },
  });

  if (users.length === 0) {
    console.log("✅ All users already have categories.");
    return;
  }

  for (const user of users) {
    await prisma.category.createMany({
      data: DEFAULT_CATEGORIES.map((cat) => ({
        userId: user.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
      })),
      skipDuplicates: true,
    });
    console.log(`  ✓ Seeded categories for ${user.email}`);
  }

  console.log("🎉 Done!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
