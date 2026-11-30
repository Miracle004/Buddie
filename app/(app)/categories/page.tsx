/**
 * Categories page — view and create expense categories
 *
 * SSR: loads user's categories server-side.
 */

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { CategoriesClient } from "@/components/categories/CategoriesClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Categories" };
export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const categories = await prisma.category.findMany({
    where: {
      OR: [
        { userId: session.user.id },
        { userId: null },
      ],
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-slate-900">Categories 🏷️</h1>
      <p className="mb-6 text-sm text-slate-500">
        These are the labels for your expenses. The defaults are ready to use — you can add your own too.
      </p>
      <CategoriesClient
        categories={categories}
        userId={session.user.id}
      />
    </div>
  );
}
