"use client";

/**
 * LoginForm — Client Component (extracted from page.tsx)
 *
 * WHY this file exists (and why it is NOT in page.tsx):
 * Next.js App Router tries to statically pre-render every page at build time.
 * `useSearchParams()` reads the URL query string — that can only happen in the
 * browser, so Next.js requires it to be wrapped in a <Suspense> boundary.
 * We achieve that by isolating the hook here and wrapping <LoginForm> in
 * <Suspense> inside page.tsx (the shell).
 */

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Buddie } from "@/components/mascot/Buddie";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export function LoginForm() {
  const router = useRouter();
  // WHY useSearchParams here and not in page.tsx:
  // This hook is the sole reason this component is in its own file.
  // The parent page.tsx wraps us in <Suspense> to satisfy Next.js's build rule.
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginInput) => {
    startTransition(async () => {
      setError(null);
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Try again.");
      } else {
        router.push(callbackUrl);
        router.refresh(); // WHY: Forces Server Components to re-fetch with the new session
      }
    });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-white to-indigo-50 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-6"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-2">
          <Buddie mood="happy" size={80} />
          <h1 className="text-2xl font-bold text-slate-900">Welcome back!</h1>
          <p className="text-sm text-slate-500">Log in to your Buddie account</p>
        </div>

        {/* Form card */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl bg-white p-6 shadow-sm border border-slate-100"
        >
          {/* Error banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </motion.div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              {...register("email")}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
            {errors.email && (
              <p className="text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              {...register("password")}
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          <motion.button
            type="submit"
            disabled={isPending}
            whileTap={{ scale: 0.98 }}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 py-3 font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70"
          >
            {isPending ? "Logging in..." : "Log in"}
          </motion.button>
        </form>

        <p className="text-center text-sm text-slate-500">
          No account?{" "}
          <Link href="/register" className="font-semibold text-amber-600 hover:underline">
            Create one free
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
