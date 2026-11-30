"use client";

/**
 * RegisterForm — Client Component
 *
 * WHY "use client": Registration needs local form state, loading transitions,
 * and calls to both a Server Action (registerUser) and next-auth's signIn().
 *
 * WHY in a separate file from page.tsx:
 * Keeps the page shell a Server Component (no "use client"). Consistent with
 * the login pattern — any page that is fully interactive lives in its own
 * *Form.tsx so the page.tsx shell can remain a Server Component.
 */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Buddie } from "@/components/mascot/Buddie";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { registerUser } from "@/lib/actions/auth.actions";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterInput) => {
    startTransition(async () => {
      setError(null);

      // WHY Server Action first, then signIn:
      // registerUser hashes the password and creates the DB record safely on
      // the server. After success we auto-sign in so the user lands on the
      // dashboard without an extra "please log in" step.
      const result = await registerUser(data);

      if (!result.success) {
        setError(result.error ?? "Registration failed");
        return;
      }

      await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      router.push("/dashboard");
      router.refresh(); // WHY: Forces Server Components to reload with the new session
    });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-white to-indigo-50 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-6"
      >
        <div className="flex flex-col items-center gap-2">
          <Buddie mood="thriving" size={80} />
          <h1 className="text-2xl font-bold text-slate-900">
            Let&apos;s get you started!
          </h1>
          <p className="text-sm text-slate-500">
            Create your free Buddie account
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl bg-white p-6 shadow-sm border border-slate-100"
        >
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </motion.div>
          )}

          {[
            { name: "name" as const, label: "Your name", type: "text", placeholder: "Alex" },
            { name: "email" as const, label: "Email", type: "email", placeholder: "you@example.com" },
            { name: "password" as const, label: "Password", type: "password", placeholder: "Min 8 chars, 1 uppercase, 1 number" },
          ].map((field) => (
            <div key={field.name} className="space-y-1">
              <label className="text-sm font-medium text-slate-700">{field.label}</label>
              <input
                {...register(field.name)}
                type={field.type}
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
              />
              {errors[field.name] && (
                <p className="text-xs text-red-500">{errors[field.name]?.message}</p>
              )}
            </div>
          ))}

          <motion.button
            type="submit"
            disabled={isPending}
            whileTap={{ scale: 0.98 }}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 py-3 font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70"
          >
            {isPending ? "Creating account..." : "Create my account"}
          </motion.button>
        </form>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-amber-600 hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
