/**
 * Landing page — statically generated (SSG)
 *
 * WHY SSG for the landing page:
 * - Content doesn't change per user or per request
 * - Build time: rendered once, served from CDN edge
 * - Zero database calls on every visit
 *
 * Next.js App Router generates this statically by default when there are
 * no dynamic functions (cookies, headers, searchParams) used.
 */

import Link from "next/link";
import { Buddie } from "@/components/mascot/Buddie";

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-white to-indigo-50 px-4">
      {/* Hero */}
      <div className="flex flex-col items-center gap-6 text-center">
        {/* Mascot */}
        <Buddie mood="happy" size={140} />

        {/* Headline */}
        <div className="space-y-2">
          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900">
            Meet{" "}
            <span className="bg-gradient-to-r from-amber-500 to-indigo-600 bg-clip-text text-transparent">
              Buddie
            </span>
          </h1>
          <p className="text-xl text-slate-600">
            Your personal money companion
          </p>
        </div>

        {/* Value props */}
        <ul className="mt-2 space-y-2 text-left text-slate-600">
          {[
            "📊 See where every naira goes",
            "🎯 Save towards things that matter",
            "💡 Know exactly when you'll run out",
            "🤖 Buddie reacts to your finances in real time",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/register"
            className="rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-amber-200 transition-all hover:scale-105 hover:shadow-xl active:scale-95"
          >
            Get started — it&apos;s free
          </Link>
          <Link
            href="/login"
            className="rounded-2xl border-2 border-slate-200 px-8 py-4 text-lg font-semibold text-slate-700 transition-all hover:border-amber-300 hover:bg-amber-50"
          >
            I have an account
          </Link>
        </div>
      </div>
    </main>
  );
}
