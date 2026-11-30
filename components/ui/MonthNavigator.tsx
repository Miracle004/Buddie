/**
 * MonthNavigator — Interactive month selector component
 *
 * Uses explicit (year, month) arithmetic to avoid JavaScript Date
 * timezone/UTC shift bugs when formatting strings.
 */

"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { formatMonthYear, formatYearMonth } from "@/lib/utils/finance";

interface MonthNavigatorProps {
  year: number;
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
}

export function MonthNavigator({ year, month }: MonthNavigatorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleMonthChange = (offset: number) => {
    let nextMonth = month + offset;
    let nextYear = year;

    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set("month", formatYearMonth(nextYear, nextMonth));
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleResetCurrent = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("month");
    router.push(`${pathname}?${params.toString()}`);
  };

  const today = new Date();
  const isActualCurrentMonth =
    year === today.getFullYear() && month === today.getMonth();

  const displayDate = new Date(year, month, 1, 12, 0, 0);

  return (
    <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-2.5 shadow-sm border border-slate-100">
      <button
        onClick={() => handleMonthChange(-1)}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition active:scale-90 text-sm font-bold"
        title="Previous Month"
        aria-label="Previous Month"
      >
        ◀
      </button>

      <div className="flex items-center gap-2">
        <span className="font-bold text-slate-800 text-sm sm:text-base">
          {formatMonthYear(displayDate)}
        </span>
        {!isActualCurrentMonth && (
          <button
            onClick={handleResetCurrent}
            className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 hover:bg-amber-200 transition active:scale-95"
          >
            Reset
          </button>
        )}
      </div>

      <button
        onClick={() => handleMonthChange(1)}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition active:scale-90 text-sm font-bold"
        title="Next Month"
        aria-label="Next Month"
      >
        ▶
      </button>
    </div>
  );
}
