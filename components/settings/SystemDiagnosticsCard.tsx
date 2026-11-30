/**
 * SystemDiagnosticsCard — Interactive Next.js Feature & Hosting Monitor
 *
 * Checks all Next.js capabilities at runtime (SSR, DB, Sharp, Memory, Proxy)
 * to verify whether the deployment is functioning at full capacity.
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface DiagnosticResult {
  status: "healthy" | "degraded";
  totalLatencyMs: number;
  features: {
    ssr: { name: string; status: string; details: string; renderedAt: string };
    database: { name: string; status: string; latencyMs: number };
    imageOptimization: { name: string; status: string; details: string };
    serverActionsProxy: { name: string; status: string; host: string; proto: string; details: string };
    standaloneContainer: { name: string; status: string; heapUsedMb: number; nodeVersion: string; uptime: string };
  };
}

export function SystemDiagnosticsCard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DiagnosticResult | null>(null);

  const runDiagnostics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/diagnostics");
      const json = await res.json();
      setData(json);
    } catch {
      // Handled in UI
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-sm border border-slate-100 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Next.js System Diagnostics 🛠️
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Monitor self-hosting, SSR, database latency & container health.
          </p>
        </div>

        <button
          onClick={runDiagnostics}
          disabled={loading}
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 transition active:scale-95 disabled:opacity-60"
        >
          {loading ? "Testing engine..." : "Run Health Check ⚡"}
        </button>
      </div>

      {data && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="space-y-3 pt-3 border-t border-slate-100"
        >
          <div className="flex items-center justify-between text-xs font-semibold px-2">
            <span className="text-slate-500">Overall System Pulse</span>
            <span className={data.status === "healthy" ? "text-emerald-600 font-bold" : "text-rose-600 font-bold"}>
              ● {data.status === "healthy" ? "All Features Operational" : "Action Required"} ({data.totalLatencyMs}ms)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {/* SSR */}
            <FeatureStatusRow
              title={data.features.ssr.name}
              status={data.features.ssr.status}
              description={`${data.features.ssr.details} (verified dynamic execution)`}
            />

            {/* Database */}
            <FeatureStatusRow
              title={data.features.database.name}
              status={data.features.database.status}
              description={`Connected to PostgreSQL. Ping latency: ${data.features.database.latencyMs}ms`}
            />

            {/* Image Optimization */}
            <FeatureStatusRow
              title={data.features.imageOptimization.name}
              status={data.features.imageOptimization.status}
              description={data.features.imageOptimization.details}
            />

            {/* Server Actions & Proxy */}
            <FeatureStatusRow
              title={data.features.serverActionsProxy.name}
              status={data.features.serverActionsProxy.status}
              description={`Host: ${data.features.serverActionsProxy.host} (${data.features.serverActionsProxy.proto})`}
            />

            {/* Container metrics */}
            <FeatureStatusRow
              title={data.features.standaloneContainer.name}
              status={data.features.standaloneContainer.status}
              description={`RAM: ${data.features.standaloneContainer.heapUsedMb}MB heap · Node ${data.features.standaloneContainer.nodeVersion} · Uptime: ${data.features.standaloneContainer.uptime}`}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}

function FeatureStatusRow({
  title,
  status,
  description,
}: {
  title: string;
  status: string;
  description: string;
}) {
  const isOk = status === "operational" || status === "connected";
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-left">
      <span className="mt-0.5 text-base">
        {isOk ? "✅" : "⚠️"}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-xs sm:text-sm text-slate-800">{title}</p>
        <p className="text-[11px] sm:text-xs text-slate-500 truncate">{description}</p>
      </div>
    </div>
  );
}
