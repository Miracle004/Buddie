/**
 * HealthScoreRing — circular progress showing budget health score
 *
 * WHY a ring instead of a bar:
 * - More visually impactful for a single KPI
 * - Easier to scan at a glance
 * - The score ties directly to Buddie's mood color
 */

"use client";

import { motion } from "framer-motion";
import { type BuddieMood } from "@/lib/types";
import { cn } from "@/lib/utils/helpers";

interface HealthScoreRingProps {
  score: number; // 0–100
  mood: BuddieMood;
}

const MOOD_COLORS: Record<BuddieMood, string> = {
  thriving: "#22C55E",
  happy:    "#F59E0B",
  neutral:  "#6366F1",
  worried:  "#F97316",
  stressed: "#EF4444",
};

const MOOD_LABELS: Record<BuddieMood, string> = {
  thriving: "Thriving! 🎉",
  happy:    "On track 👍",
  neutral:  "Okay 😐",
  worried:  "Needs attention ⚠️",
  stressed: "Over budget 🚨",
};

export function HealthScoreRing({ score, mood }: HealthScoreRingProps) {
  const color = MOOD_COLORS[mood];
  const circumference = 2 * Math.PI * 36; // radius = 36
  const offset = circumference * (1 - score / 100);

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
      {/* Ring */}
      <div className="relative flex-shrink-0">
        <svg width="88" height="88" viewBox="0 0 88 88">
          {/* Track */}
          <circle cx="44" cy="44" r="36" fill="none" stroke="#F1F5F9" strokeWidth="8" />
          {/* Progress */}
          <motion.circle
            cx="44"
            cy="44"
            r="36"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "easeOut" }}
            // WHY rotate: SVG circles start at 3 o'clock; we want 12 o'clock
            style={{ transformOrigin: "44px 44px", transform: "rotate(-90deg)" }}
          />
        </svg>
        {/* Score text in center */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-extrabold" style={{ color }}>
            {score}
          </span>
        </div>
      </div>

      {/* Labels */}
      <div>
        <p className="text-sm text-slate-500">Budget health</p>
        <p className="mt-0.5 font-semibold text-slate-800">{MOOD_LABELS[mood]}</p>
        <p className="mt-1 text-xs text-slate-400">Score out of 100</p>
      </div>
    </div>
  );
}
