/**
 * BuddieSpeech — The speech bubble that appears above Buddie
 *
 * Buddie "talks" to the user based on their financial state.
 * Messages are contextual: not just data, but encouragement or gentle warnings.
 */

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { type BuddieMood } from "@/lib/types";

interface BuddieSpeechProps {
  mood: BuddieMood;
  customMessage?: string; // override the default mood message
}

// Mood → array of messages (randomly picked for variety)
const MOOD_MESSAGES: Record<BuddieMood, string[]> = {
  thriving: [
    "You're absolutely crushing it! 🚀",
    "Financial goals? Consider them MET! 🎯",
    "Look at you, being all responsible! 💪",
  ],
  happy: [
    "You're doing great, keep it up! 😊",
    "Smart spending = more savings. You've got this!",
    "On track this month. Proud of you!",
  ],
  neutral: [
    "Keeping an eye on things... 👀",
    "You're doing okay, but there's room to tighten up.",
    "Watch the small expenses — they add up!",
  ],
  worried: [
    "Hey, spending is getting a bit high this month...",
    "You might want to slow down a little 🤔",
    "Remember your end-of-month goal!",
  ],
  stressed: [
    "Okay, let's pump the brakes! 🛑",
    "You're spending faster than the month is moving...",
    "This is exactly why we plan together! Let's regroup.",
  ],
};

export function BuddieSpeech({ mood, customMessage }: BuddieSpeechProps) {
  const messages = MOOD_MESSAGES[mood];
  // Deterministic "random" pick based on current minute — consistent within a session
  const message =
    customMessage ?? messages[Math.floor(Date.now() / 60000) % messages.length];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={mood + message}
        initial={{ opacity: 0, y: 8, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.95 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative max-w-xs rounded-2xl bg-white px-4 py-3 shadow-lg"
      >
        {/* Speech bubble tail */}
        <div className="absolute -bottom-2 left-1/2 h-0 w-0 -translate-x-1/2 border-x-8 border-t-8 border-x-transparent border-t-white" />
        <p className="text-center text-sm font-medium text-slate-700">
          {message}
        </p>
      </motion.div>
    </AnimatePresence>
  );
}
