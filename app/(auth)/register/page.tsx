/**
 * Register Page — Server Component shell
 *
 * WHY no "use client" here:
 * Next.js pre-renders this at build time. All interactive logic lives in
 * RegisterForm.tsx. No useSearchParams() here, but the Suspense boundary
 * is still a good practice so the page hydrates gracefully.
 */

import { Suspense } from "react";
import { RegisterForm } from "./RegisterForm";
import { Buddie } from "@/components/mascot/Buddie";

function RegisterSkeleton() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-white to-indigo-50 px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <Buddie mood="thriving" size={80} />
          <div className="h-7 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-4 w-52 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-12 animate-pulse rounded-xl bg-amber-100" />
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterSkeleton />}>
      <RegisterForm />
    </Suspense>
  );
}
