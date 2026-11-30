/**
 * QuickAddFAB — now receives categories from the layout Server Component
 */

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface QuickAddFABProps {
  categories: Category[];
}

export function QuickAddFAB({ categories }: QuickAddFABProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-20 right-4 sm:right-6 md:bottom-8 md:right-8 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-400 text-3xl font-light text-white shadow-xl shadow-amber-300/50"
        aria-label="Log new expense"
      >
        +
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <ExpenseForm
            categories={categories}
            onClose={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
