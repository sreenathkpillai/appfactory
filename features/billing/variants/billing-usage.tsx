"use client";

import * as React from "react";
import {
  Lightning,
  Crown,
  ArrowsClockwise,
  Receipt,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface UsageDay {
  label: string;
  calls: number;
  storage: number;
  compute: number;
}

interface UsageCategory {
  name: string;
  used: number;
  limit: number;
  unit: string;
  cost: string;
}

interface Alert {
  id: string;
  severity: "warning" | "critical";
  message: string;
  detail: string;
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes fade-up{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes meter-fill{0%{width:0}100%{width:var(--fill)}}
@keyframes bar-grow{0%{height:0}100%{height:var(--h)}}
@keyframes glow-pulse{0%,100%{opacity:.4}50%{opacity:.7}}
@keyframes pulse-alert{0%,100%{opacity:1}50%{opacity:.6}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const DAILY_USAGE: UsageDay[] = [
  { label: "Mon", calls: 1200, storage: 2.1, compute: 45 },
  { label: "Tue", calls: 1450, storage: 2.3, compute: 52 },
  { label: "Wed", calls: 980, storage: 1.8, compute: 38 },
  { label: "Thu", calls: 1680, storage: 2.8, compute: 61 },
  { label: "Fri", calls: 2100, storage: 3.2, compute: 78 },
  { label: "Sat", calls: 620, storage: 0.9, compute: 22 },
  { label: "Sun", calls: 480, storage: 0.7, compute: 18 },
];

const MAX_CALLS = 2500;

const CURRENT_PERIOD = {
  used: 8420,
  limit: 10000,
  currentCost: "$34.20",
  projectedCost: "$41.50",
  daysLeft: 12,
  billingCycle: "Apr 1 – Apr 30, 2026",
};

const CATEGORIES: UsageCategory[] = [
  { name: "API Calls", used: 8420, limit: 10000, unit: "calls", cost: "$16.84" },
  { name: "Storage", used: 32, limit: 50, unit: "GB", cost: "$9.60" },
  { name: "Compute Hours", used: 314, limit: 500, unit: "hrs", cost: "$6.28" },
  { name: "Bandwidth", used: 78, limit: 200, unit: "GB", cost: "$1.56" },
];

const ALERTS: Alert[] = [
  {
    id: "alert-1", severity: "critical",
    message: "API calls at 84% of limit",
    detail: "You've used 8,420 of 10,000 API calls. At your current rate, you'll exceed your limit in ~4 days.",
  },
  {
    id: "alert-2", severity: "warning",
    message: "Compute spike detected",
    detail: "Friday's compute usage was 78 hrs — 73% above your daily average. Check for runaway jobs.",
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Billing Usage
 *
 * Usage-based billing dashboard with daily chart, cost projections,
 * category breakdowns, limit alerts, and upgrade suggestions.
 * Uses Tailwind semantic tokens -- no hardcoded colors.
 *
 * Required wiring:
 * - design-system feature for color tokens and glass utilities
 */
export default function BillingUsage() {
  const [chartMetric, setChartMetric] = React.useState<"calls" | "storage" | "compute">("calls");

  const periodPct = Math.round((CURRENT_PERIOD.used / CURRENT_PERIOD.limit) * 100);

  return (
    <div
      data-testid="billing-page"
      className="relative min-h-screen overflow-hidden bg-surface px-4 py-12 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full bg-primary-500/10 blur-3xl"
          style={{ animation: "glow-pulse 6s ease-in-out infinite" }}
        />
        <div
          className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-secondary-500/10 blur-3xl"
          style={{ animation: "glow-pulse 8s ease-in-out infinite 2s" }}
        />
      </div>

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <div
          className="mb-10"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Usage & Costs
          </h1>
          <p className="mt-2 text-text-secondary">
            Monitor consumption, projected costs, and usage alerts.
          </p>
        </div>

        {/* Current period + projection cards */}
        <div
          className="mb-8 grid gap-4 sm:grid-cols-3"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .1s both" }}
        >
          <div
            data-testid="billing-usage-meter"
            className="rounded-2xl border border-primary-500/20 bg-surface p-5"
          >
            <p className="text-sm font-medium text-text-secondary">Current Usage</p>
            <p className="mt-1 text-2xl font-bold text-text-primary">{periodPct}%</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-border/50">
              <div
                className={`h-full rounded-full ${
                  periodPct >= 80 ? "bg-tertiary-500" : "bg-primary-500"
                }`}
                style={
                  {
                    "--fill": `${periodPct}%`,
                    width: `${periodPct}%`,
                    animation: "meter-fill .8s cubic-bezier(.16,1,.3,1) both",
                  } as React.CSSProperties
                }
              />
            </div>
            <p className="mt-1.5 text-xs text-text-muted">
              {CURRENT_PERIOD.used.toLocaleString()} / {CURRENT_PERIOD.limit.toLocaleString()} calls
            </p>
          </div>

          <div
            data-testid="billing-cost-projection"
            className="rounded-2xl border border-tertiary-500/20 bg-surface p-5"
          >
            <p className="text-sm font-medium text-text-secondary">Projected Bill</p>
            <p className="mt-1 text-2xl font-bold text-tertiary-500">
              {CURRENT_PERIOD.projectedCost}
            </p>
            <p className="mt-1.5 text-xs text-text-muted">
              Current: {CURRENT_PERIOD.currentCost} &middot; {CURRENT_PERIOD.daysLeft} days left
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-sm font-medium text-text-secondary">Billing Cycle</p>
            <p className="mt-1 text-lg font-bold text-text-primary">
              {CURRENT_PERIOD.billingCycle}
            </p>
            <p className="mt-1.5 text-xs text-text-muted">
              {CURRENT_PERIOD.daysLeft} days remaining
            </p>
          </div>
        </div>

        {/* Usage chart */}
        <div
          data-testid="billing-usage-chart"
          className="mb-8 rounded-2xl border border-border bg-surface p-6"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .2s both" }}
        >
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="flex items-center gap-2 text-lg font-bold text-text-primary">
              <ArrowsClockwise size={20} weight="duotone" className="text-secondary-500" />
              Daily Usage
            </h3>
            <div className="flex gap-1">
              {(["calls", "storage", "compute"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setChartMetric(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-all ${
                    chartMetric === m
                      ? "bg-primary-500/15 text-primary-500"
                      : "text-text-muted hover:bg-surface-hover hover:text-text-secondary"
                  }`}
                >
                  {m === "calls" ? "API Calls" : m === "storage" ? "Storage" : "Compute"}
                </button>
              ))}
            </div>
          </div>

          {/* Bar chart */}
          <div className="flex items-end gap-3" style={{ height: 180 }}>
            {DAILY_USAGE.map((day, i) => {
              const val = day[chartMetric];
              const maxVal = chartMetric === "calls" ? MAX_CALLS : chartMetric === "storage" ? 5 : 100;
              const heightPct = Math.min((val / maxVal) * 100, 100);
              const isHigh = heightPct >= 75;
              return (
                <div key={day.label} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-medium text-text-muted">
                    {chartMetric === "calls"
                      ? val.toLocaleString()
                      : chartMetric === "storage"
                        ? `${val}GB`
                        : `${val}h`}
                  </span>
                  <div className="relative w-full" style={{ height: 140 }}>
                    <div
                      className={`absolute bottom-0 w-full rounded-t-lg transition-all ${
                        isHigh ? "bg-tertiary-500/80" : "bg-primary-500/70"
                      }`}
                      style={
                        {
                          "--h": `${heightPct}%`,
                          height: `${heightPct}%`,
                          animation: `bar-grow .6s cubic-bezier(.16,1,.3,1) ${0.05 * i}s both`,
                        } as React.CSSProperties
                      }
                    />
                  </div>
                  <span className="text-[10px] font-medium text-text-muted">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Two-column: Breakdown + Alerts */}
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Breakdown table */}
          <div
            data-testid="billing-breakdown-table"
            className="rounded-2xl border border-border bg-surface p-6 lg:col-span-3"
            style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .3s both" }}
          >
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-text-primary">
              <Receipt size={20} weight="duotone" className="text-primary-500" />
              Usage Breakdown
            </h3>
            <div className="space-y-4">
              {CATEGORIES.map((cat) => {
                const pct = Math.round((cat.used / cat.limit) * 100);
                const isHigh = pct >= 80;
                return (
                  <div key={cat.name}>
                    <div className="mb-1.5 flex items-baseline justify-between">
                      <span className="text-sm font-medium text-text-primary">
                        {cat.name}
                      </span>
                      <div className="flex items-baseline gap-3">
                        <span className="text-xs text-text-muted">
                          {cat.used.toLocaleString()} / {cat.limit.toLocaleString()} {cat.unit}
                        </span>
                        <span className="text-sm font-semibold text-text-primary">
                          {cat.cost}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-border/50">
                      <div
                        className={`h-full rounded-full ${
                          isHigh ? "bg-tertiary-500" : "bg-primary-500"
                        }`}
                        style={
                          {
                            "--fill": `${pct}%`,
                            width: `${pct}%`,
                            animation: "meter-fill .8s cubic-bezier(.16,1,.3,1) both",
                          } as React.CSSProperties
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Alerts */}
          <div
            data-testid="billing-alerts-section"
            className="lg:col-span-2"
            style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .4s both" }}
          >
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-text-primary">
              <Lightning size={20} weight="duotone" className="text-tertiary-500" />
              Alerts
            </h3>
            <div className="space-y-3">
              {ALERTS.map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-4 ${
                    alert.severity === "critical"
                      ? "border-error/20 bg-error/5"
                      : "border-tertiary-500/20 bg-tertiary-500/5"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div
                      className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                        alert.severity === "critical" ? "bg-error" : "bg-tertiary-500"
                      }`}
                      style={
                        alert.severity === "critical"
                          ? { animation: "pulse-alert 2s ease-in-out infinite" }
                          : undefined
                      }
                    />
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          alert.severity === "critical" ? "text-error" : "text-tertiary-500"
                        }`}
                      >
                        {alert.message}
                      </p>
                      <p className="mt-1 text-xs text-text-secondary">
                        {alert.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upgrade suggestion */}
        <div
          data-testid="billing-upgrade-suggestion"
          className="mt-8 rounded-2xl border border-primary-500/20 bg-primary-500/5 p-6 sm:p-8"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .5s both" }}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/15 text-primary-500">
                <Crown size={24} weight="duotone" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-text-primary">
                  Running out of room?
                </h3>
                <p className="text-sm text-text-secondary">
                  At your current rate, your next bill will be ~{CURRENT_PERIOD.projectedCost}.
                  Upgrade to Enterprise for unlimited usage and predictable pricing.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 text-sm font-semibold text-surface shadow-lg shadow-primary-500/25 transition-all hover:shadow-xl hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              <Crown size={16} weight="duotone" />
              Upgrade Plan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
