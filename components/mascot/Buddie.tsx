/**
 * Buddie — The mascot SVG component
 *
 * WHY a mascot:
 * - Makes the app feel like a companion, not a tool
 * - The mood system (thriving/happy/neutral/worried/stressed) ties directly
 *   to the user's financial health score, making abstract data feel personal
 *
 * Design: Buddie is a friendly coin character with big expressive eyes.
 * Each mood changes his eyes, mouth, and body color via Framer Motion.
 *
 * WHY Framer Motion for animations:
 * - Declarative: describe the target state, not the animation steps
 * - Physics-based springs feel natural
 * - Performance: uses GPU-accelerated transforms
 */

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { type BuddieMood } from "@/lib/types";

interface BuddieProps {
  mood?: BuddieMood;
  size?: number;
  className?: string;
  animate?: boolean; // set false to render statically (e.g. loading states)
}

// Mood → visual config mapping
const MOOD_CONFIG: Record<
  BuddieMood,
  { bodyColor: string; eyeExpression: string; mouthPath: string; label: string }
> = {
  thriving: {
    bodyColor: "#22C55E", // green
    eyeExpression: "happy",
    mouthPath: "M 35 68 Q 50 82 65 68", // big smile
    label: "Buddie is thriving! 🎉",
  },
  happy: {
    bodyColor: "#F59E0B", // amber — Buddie's default "coin" color
    eyeExpression: "happy",
    mouthPath: "M 38 67 Q 50 78 62 67", // smile
    label: "Buddie is happy 😊",
  },
  neutral: {
    bodyColor: "#F59E0B",
    eyeExpression: "neutral",
    mouthPath: "M 38 68 L 62 68", // straight line
    label: "Buddie is watching 🤔",
  },
  worried: {
    bodyColor: "#EF4444", // red-ish
    eyeExpression: "worried",
    mouthPath: "M 38 72 Q 50 64 62 72", // frown
    label: "Buddie is worried 😟",
  },
  stressed: {
    bodyColor: "#DC2626", // deep red
    eyeExpression: "stressed",
    mouthPath: "M 35 74 Q 50 62 65 74", // deep frown
    label: "Buddie is stressed! 😰",
  },
};

export function Buddie({
  mood = "happy",
  size = 120,
  className = "",
  animate = true,
}: BuddieProps) {
  const config = MOOD_CONFIG[mood];

  return (
    <motion.div
      className={`inline-block ${className}`}
      style={{ width: size, height: size }}
      // Idle bounce animation to make Buddie feel alive
      animate={
        animate
          ? {
              y: [0, -6, 0],
            }
          : {}
      }
      transition={
        animate
          ? {
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }
          : {}
      }
      aria-label={config.label}
      role="img"
    >
      <svg
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
      >
        {/* ── Body (coin shape) ── */}
        <motion.circle
          cx="50"
          cy="55"
          r="38"
          animate={{ fill: config.bodyColor }}
          transition={{ duration: 0.5 }}
        />

        {/* ── Coin rim highlight ── */}
        <motion.circle
          cx="50"
          cy="55"
          r="38"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="4"
        />

        {/* ── Inner coin face ── */}
        <motion.circle
          cx="50"
          cy="55"
          r="30"
          animate={{ fill: config.bodyColor }}
          transition={{ duration: 0.5 }}
          style={{ filter: "brightness(1.15)" }}
        />

        {/* ── Eyes ── */}
        <BuddieEyes expression={config.eyeExpression} />

        {/* ── Mouth ── */}
        <motion.path
          d={config.mouthPath}
          animate={{ d: config.mouthPath }}
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          transition={{ duration: 0.4, ease: "easeOut" }}
        />

        {/* ── Coin symbol (₦) ── */}
        <text
          x="50"
          y="20"
          textAnchor="middle"
          fontSize="14"
          fontWeight="bold"
          fill="white"
          style={{ fontFamily: "system-ui" }}
        >
          ₦
        </text>
      </svg>
    </motion.div>
  );
}

// ─── Eye sub-component ─────────────────────────────────────────────────────────

function BuddieEyes({ expression }: { expression: string }) {
  const isStressed = expression === "stressed";
  const isWorried = expression === "worried";
  const isHappy = expression === "happy";

  return (
    <g>
      {/* Left eye */}
      <motion.ellipse
        cx="38"
        cy="52"
        rx={isHappy ? 5 : 5}
        ry={isStressed ? 3 : 6}
        fill="white"
        animate={{ ry: isStressed ? 3 : 6 }}
        transition={{ duration: 0.3 }}
      />
      <motion.circle cx="39" cy="52" r="2.5" fill="#1E293B" />

      {/* Right eye */}
      <motion.ellipse
        cx="62"
        cy="52"
        rx={5}
        ry={isStressed ? 3 : 6}
        fill="white"
        animate={{ ry: isStressed ? 3 : 6 }}
        transition={{ duration: 0.3 }}
      />
      <motion.circle cx="63" cy="52" r="2.5" fill="#1E293B" />

      {/* Worry lines (shown for worried/stressed) */}
      {(isWorried || isStressed) && (
        <AnimatePresence>
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <line x1="33" y1="45" x2="38" y2="47" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="62" y1="47" x2="67" y2="45" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </motion.g>
        </AnimatePresence>
      )}

      {/* Happy sparkles */}
      {isHappy && (
        <AnimatePresence>
          <motion.g
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <text x="72" y="45" fontSize="8">✨</text>
          </motion.g>
        </AnimatePresence>
      )}
    </g>
  );
}
