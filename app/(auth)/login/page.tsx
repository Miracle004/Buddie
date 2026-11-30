/**
 * Login Page — Server Component shell
 *
 * WHY this is a Server Component (no "use client"):
 * Next.js pre-renders this page at build time. The actual interactive form
 * lives in LoginForm.tsx. By wrapping <LoginForm> in <Suspense> here, we
 * satisfy Next.js's requirement that any component calling useSearchParams()
 * must be inside a Suspense boundary.
 *
 * The fallback renders instantly so the user never sees a blank screen —
 * it shows the same layout skeleton while the client bundle hydrates.
 */

import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { Buddie } from "@/components/mascot/Buddie";

/** Minimal skeleton shown during the brief client hydration window */
function LoginSkeleton() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-white to-indigo-50 px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <Buddie mood="happy" size={80} />
          <div className="h-7 w-40 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-4 w-52 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-12 animate-pulse rounded-xl bg-amber-100" />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}
