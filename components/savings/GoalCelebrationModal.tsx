/**
 * GoalCelebrationModal — Celebration modal when a savings goal is reached (100%)
 *
 * Displays animated confetti particles, Buddie in 'thriving' mood,
 * and encouraging messaging celebrating the milestone.
 */

"use client";

import { motion } from "framer-motion";
import { Buddie } from "@/components/mascot/Buddie";
import { formatCurrency } from "@/lib/utils/finance";

interface GoalCelebrationModalProps {
  goalName: string;
  goalEmoji: string | null;
  amount: number;
  onClose: () => void;
}

// Particle colors and positions for confetti bursts
const CONFETTI = [
  { x: -120, y: -90, color: "#F59E0B", size: 10, delay: 0.1 },
  { x: 130, y: -80, color: "#10B981", size: 8, delay: 0.2 },
  { x: -90, y: -140, color: "#EC4899", size: 12, delay: 0.15 },
  { x: 90, y: -130, color: "#6366F1", size: 9, delay: 0.25 },
  { x: -140, y: -30, color: "#3B82F6", size: 11, delay: 0.3 },
  { x: 140, y: -20, color: "#F97316", size: 9, delay: 0.18 },
  { x: -60, y: -160, color: "#8B5CF6", size: 10, delay: 0.22 },
  { x: 70, y: -170, color: "#EAB308", size: 8, delay: 0.35 },
];

export function GoalCelebrationModal({
  goalName,
  goalEmoji,
  amount,
  onClose,
}: GoalCelebrationModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.7, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-sm flex-col items-center rounded-3xl bg-white p-7 text-center shadow-2xl overflow-hidden"
      >
        {/* Confetti particles */}
        {CONFETTI.map((c, i) => (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
            animate={{
              x: c.x,
              y: c.y,
              opacity: [0, 1, 0],
              scale: [0, 1.3, 0.8],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 1.8,
              delay: c.delay,
              repeat: Infinity,
              repeatDelay: 2,
            }}
            className="absolute rounded-full"
            style={{
              width: c.size,
              height: c.size,
              backgroundColor: c.color,
            }}
          />
        ))}

        {/* Buddie mascot celebration */}
        <div className="relative mb-3">
          <Buddie mood="thriving" size={100} />
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="absolute -top-2 -right-2 text-3xl"
          >
            🎉
          </motion.span>
        </div>

        <motion.h2
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-2xl font-black text-slate-900"
        >
          GOAL COMPLETED!
        </motion.h2>

        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-2 text-base font-medium text-slate-700"
        >
          {goalEmoji} {goalName}
        </motion.p>

        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-2 rounded-2xl bg-amber-50 px-4 py-2 text-lg font-extrabold text-amber-700 border border-amber-100"
        >
          {formatCurrency(amount)} Saved!
        </motion.div>

        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-4 text-xs leading-relaxed text-slate-500"
        >
          Every single naira saved was a conscious choice toward what matters to you.
          Buddie is so proud of you! ✨
        </motion.p>

        <motion.button
          onClick={onClose}
          whileTap={{ scale: 0.95 }}
          className="mt-6 w-full rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 py-3.5 font-bold text-white shadow-lg shadow-amber-200 transition-all hover:scale-[1.02]"
        >
          Celebrate & Continue 🚀
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
