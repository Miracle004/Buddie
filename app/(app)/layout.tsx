/**
 * Protected app layout
 *
 * Now fetches user categories server-side and passes them into QuickAddFAB
 * so the expense form dropdown is populated correctly.
 *
 * WHY fetch here vs. inside the FAB:
 * FAB is a Client Component — it can't do server-side DB queries.
 * This layout is a Server Component, so it fetches once and passes
 * categories as a serializable prop to the client FAB.
 */

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { QuickAddFAB } from "@/components/expenses/QuickAddFAB";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Fetch this user's categories (defaults + custom) for the expense form
  const categories = await prisma.category.findMany({
    where: {
      OR: [
        { userId: session.user.id },
        { userId: null }, // system-seeded defaults
      ],
    },
    select: { id: true, name: true, icon: true, color: true },
    orderBy: { name: "asc" },
  });

  const user = {
    name: session.user.name ?? "You",
    email: session.user.email ?? "",
    image: session.user.image ?? null,
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar className="hidden md:flex" user={user} />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 md:pl-64">
        {children}
      </main>
      <BottomNav className="md:hidden" />
      <QuickAddFAB categories={categories} />
    </div>
  );
}
