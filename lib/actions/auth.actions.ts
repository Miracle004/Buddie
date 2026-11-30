/**
 * Server Actions — Auth (register)
 */

"use server";

import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validations/auth";
import { DEFAULT_CATEGORIES } from "@/lib/constants/categories";
import bcrypt from "bcryptjs";

/**
 * Register a new user and seed their default categories
 *
 * WHY seed categories: New users need categories to log expenses immediately.
 * We create user-owned copies of the defaults so they can customize them later.
 */
export async function registerUser(rawData: unknown) {
  try {
    const data = registerSchema.parse(rawData);

    // Check if email already exists
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });

    if (existing) {
      return { success: false, error: "An account with this email already exists" };
    }

    // WHY bcrypt with saltRounds=12: Higher rounds = more compute per attempt
    // = slower brute force. 12 is the production standard (10 is dev-friendly).
    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        // Seed default categories for this new user
        categories: {
          create: DEFAULT_CATEGORIES.map((cat) => ({
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
          })),
        },
      },
    });

    return { success: true, userId: user.id };
  } catch (error) {
    console.error("[registerUser]", error);
    return { success: false, error: "Registration failed. Please try again." };
  }
}
