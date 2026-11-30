/**
 * SpendingChart — Pie/bar chart of category breakdown
 *
 * WHY "use client": Recharts requires browser APIs (SVG rendering, animations)
 * and cannot run on the server.
 *
 * WHY data is passed as props: The parent (DashboardPage) is a Server Component
 * that fetches the data. It passes serialized data down to this Client Component.
 * This pattern is called "lifting server data down" — keeping data fetching
 * on the server while delegating rendering to the client where needed.
 */

"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { type CategoryBreakdown } from "@/lib/types";
import { formatCurrency } from "@/lib/utils/finance";

interface SpendingChartProps {
  data: CategoryBreakdown[];
}

export function SpendingChart({ data }: SpendingChartProps) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
      <h3 className="mb-4 font-semibold text-slate-800">Spending Breakdown</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
            dataKey="total"
            nameKey="categoryName"
          >
            {data.map((entry) => (
              <Cell key={entry.categoryId} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            // WHY cast: Recharts v3 Formatter type uses ValueType (number|string|undefined)
            // We handle all cases explicitly
            formatter={(value) => {
              const num = Number(value ?? 0);
              return [formatCurrency(num), ""];
            }}
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #F1F5F9",
              fontSize: "13px",
            }}
          />
          <Legend
            formatter={(value) => (
              <span className="text-xs text-slate-600">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Category list with percentages */}
      <div className="mt-2 space-y-1.5">
        {data.slice(0, 5).map((cat) => (
          <div key={cat.categoryId} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
              style={{ backgroundColor: cat.color }}
            />
            <span className="flex-1 text-slate-600">
              {cat.icon} {cat.categoryName}
            </span>
            <span className="font-medium text-slate-800">
              {formatCurrency(cat.total)}
            </span>
            <span className="text-xs text-slate-400">{cat.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
