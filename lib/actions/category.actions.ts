/**
 * Server Action — Category mutations
 */

"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const categorySchema = z.object({
  name:  z.string().min(1).max(50),
  icon:  z.string().min(1),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a hex color"),
});

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function createCategory(rawData: unknown) {
  try {
    const userId = await requireUser();
    const data = categorySchema.parse(rawData);

    await prisma.category.create({
      data: { userId, name: data.name, icon: data.icon, color: data.color },
    });

    revalidatePath("/categories");
    revalidatePath("/expenses");

    return { success: true };
  } catch (error) {
    console.error("[createCategory]", error);
    return { success: false, error: "Failed to create category" };
  }
}
