"use client";

import * as React from "react";
import {
  ChartLine,
  TrendUp,
  TrendDown,
  Users,
  Lightning,
  Globe,
  Export,
  CheckCircle,
  WarningCircle,
  ArrowUp,
  ArrowDown,
  Minus,
  Flag,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Environment = "production" | "staging" | "development";

interface MetricCard {
  label: string;
  flagOn: string;
  flagOff: string;
  delta: number;
  unit: string;
}

interface EvalPoint {
  day: string;
  trueCount: number;
  falseCount: number;
}

interface EnvBreakdown {
  env: Environment;
  evaluations: number;
  trueRate: number;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 50;

const ENV_STYLES: Record<Environment, { bg: string; text: string; dot: string }> = {
  production: {
    bg: "bg-error-100 dark:bg-error-900/40",
    text: "text-error-700 dark:text-error-300",
    dot: "bg-error-500",
  },
  staging: {
    bg: "bg-warning-100 dark:bg-warning-900/40",
    text: "text-warning-700 dark:text-warning-300",
    dot: "bg-warning-500",
  },
  development: {
    bg: "bg-success-100 dark:bg-success-900/40",
    text: "text-success-700 dark:text-success-300",
    dot: "bg-success-500",
  },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const EVAL_DATA: EvalPoint[] = [
  { day: "Mar 25", trueCount: 1200, falseCount: 3400 },
  { day: "Mar 26", trueCount: 1450, falseCount: 3200 },
  { day: "Mar 27", trueCount: 1800, falseCount: 2900 },
  { day: "Mar 28", trueCount: 2100, falseCount: 2600 },
  { day: "Mar 29", trueCount: 2400, falseCount: 2300 },
  { day: "Mar 30", trueCount: 2650, falseCount: 2100 },
  { day: "Mar 31", trueCount: 2900, falseCount: 1800 },
  { day: "Apr 01", trueCount: 3100, falseCount: 1600 },
  { day: "Apr 02", trueCount: 3400, falseCount: 1400 },
  { day: "Apr 03", trueCount: 3600, falseCount: 1200 },
];

const METRICS: MetricCard[] = [
  { label: "Conversion Rate", flagOn: "4.8%", flagOff: "3.2%", delta: 50, unit: "%" },
  { label: "Engagement Score", flagOn: "72", flagOff: "58", delta: 24.1, unit: "pts" },
  { label: "Error Rate", flagOn: "0.12%", flagOff: "0.34%", delta: -64.7, unit: "%" },
  { label: "Avg. Session Time", flagOn: "4m 32s", flagOff: "3m 15s", delta: 39.5, unit: "" },
];

const ENV_BREAKDOWN: EnvBreakdown[] = [
  { env: "production", evaluations: 142300, trueRate: 35 },
  { env: "staging", evaluations: 8420, trueRate: 100 },
  { env: "development", evaluations: 3150, trueRate: 100 },
];

const DISTRIBUTION = [
  { label: "Flag ON", value: 35, color: "text-primary-500", fill: "fill-primary-500" },
  { label: "Flag OFF", value: 65, color: "text-secondary-400", fill: "fill-secondary-300 dark:fill-secondary-600" },
];

/* ------------------------------------------------------------------ */
/*  SVG Line chart                                                     */
/* ------------------------------------------------------------------ */

function EvalChart({ data }: { data: EvalPoint[] }) {
  const w = 400;
  const h = 160;
  const pad = { top: 16, right: 16, bottom: 28, left: 40 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;

  const maxVal = Math.max(...data.flatMap((d) => [d.trueCount, d.falseCount]), 1);

  const toX = (i: number) => pad.left + (i / (data.length - 1)) * chartW;
  const toY = (v: number) => pad.top + chartH - (v / maxVal) * chartH;

  const trueLine = data.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(d.trueCount)}`).join(" ");
  const falseLine = data.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(d.falseCount)}`).join(" ");

  const trueArea = `${trueLine} L ${toX(data.length - 1)} ${pad.top + chartH} L ${toX(0)} ${pad.top + chartH} Z`;
  const falseArea = `${falseLine} L ${toX(data.length - 1)} ${pad.top + chartH} L ${toX(0)} ${pad.top + chartH} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="xMidYMid meet">
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
        const y = pad.top + chartH * (1 - pct);
        return (
          <g key={pct}>
            <line
              x1={pad.left}
              y1={y}
              x2={w - pad.right}
              y2={y}
              className="stroke-secondary-200 dark:stroke-secondary-800"
              strokeWidth={0.5}
            />
            <text
              x={pad.left - 6}
              y={y + 3}
              textAnchor="end"
              className="fill-secondary-400 dark:fill-secondary-500"
              fontSize={8}
            >
              {Math.round(maxVal * pct).toLocaleString()}
            </text>
          </g>
        );
      })}

      {/* X labels */}
      {data.map((d, i) => {
        if (i % 2 !== 0 && i !== data.length - 1) return null;
        return (
          <text
            key={d.day}
            x={toX(i)}
            y={h - 4}
            textAnchor="middle"
            className="fill-secondary-400 dark:fill-secondary-500"
            fontSize={8}
          >
            {d.day}
          </text>
        );
      })}

      {/* Area fills */}
      <path d={trueArea} className="fill-primary-500/10 dark:fill-primary-400/10" />
      <path d={falseArea} className="fill-secondary-400/10 dark:fill-secondary-500/10" />

      {/* Lines */}
      <path
        d={trueLine}
        fill="none"
        className="stroke-primary-500 dark:stroke-primary-400"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={falseLine}
        fill="none"
        className="stroke-secondary-400 dark:stroke-secondary-500"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="4 3"
      />

      {/* Dots on endpoints */}
      <circle cx={toX(data.length - 1)} cy={toY(data[data.length - 1].trueCount)} r={3} className="fill-primary-500 dark:fill-primary-400" />
      <circle cx={toX(data.length - 1)} cy={toY(data[data.length - 1].falseCount)} r={3} className="fill-secondary-400 dark:fill-secondary-500" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Pie chart                                                          */
/* ------------------------------------------------------------------ */

function PieChart({ segments }: { segments: { value: number; fill: string }[] }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  const r = 40;
  const cx = 50;
  const cy = 50;
  let cumulativeAngle = -90;

  const paths = segments.map((seg) => {
    const angle = (seg.value / total) * 360;
    const startAngle = cumulativeAngle;
    const endAngle = startAngle + angle;
    cumulativeAngle = endAngle;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const largeArc = angle > 180 ? 1 : 0;

    return {
      d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      fill: seg.fill,
    };
  });

  return (
    <svg viewBox="0 0 100 100" className="w-24 h-24">
      {paths.map((p, i) => (
        <path key={i} d={p.d} className={p.fill} />
      ))}
      <circle cx={cx} cy={cy} r={20} className="fill-white dark:fill-secondary-900" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Delta arrow                                                        */
/* ------------------------------------------------------------------ */

function DeltaBadge({ delta }: { delta: number }) {
  const isPositive = delta > 0;
  const isNeutral = delta === 0;
  const Icon = isNeutral ? Minus : isPositive ? ArrowUp : ArrowDown;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium",
        isNeutral && "bg-secondary-100 dark:bg-secondary-800 text-secondary-500",
        isPositive && "bg-success-100 dark:bg-success-900/40 text-success-700 dark:text-success-300",
        !isPositive && !isNeutral && "bg-error-100 dark:bg-error-900/40 text-error-700 dark:text-error-300"
      )}
    >
      <Icon className="h-3 w-3" />
      {Math.abs(delta).toFixed(1)}%
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Confidence badge                                                   */
/* ------------------------------------------------------------------ */

function ConfidenceBadge({ level }: { level: "high" | "medium" | "low" }) {
  const styles = {
    high: {
      bg: "bg-success-100 dark:bg-success-900/40",
      text: "text-success-700 dark:text-success-300",
      label: "Statistically Significant",
      icon: CheckCircle,
    },
    medium: {
      bg: "bg-warning-100 dark:bg-warning-900/40",
      text: "text-warning-700 dark:text-warning-300",
      label: "Approaching Significance",
      icon: WarningCircle,
    },
    low: {
      bg: "bg-secondary-100 dark:bg-secondary-800",
      text: "text-secondary-600 dark:text-secondary-400",
      label: "Insufficient Data",
      icon: Minus,
    },
  };

  const s = styles[level];
  const Icon = s.icon;

  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium", s.bg, s.text)}>
      <Icon weight="bold" className="h-3.5 w-3.5" />
      {s.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function FlagsAnalytics() {
  const totalEvals = EVAL_DATA.reduce((s, d) => s + d.trueCount + d.falseCount, 0);
  const latestTrue = EVAL_DATA[EVAL_DATA.length - 1].trueCount;
  const prevTrue = EVAL_DATA[EVAL_DATA.length - 2].trueCount;
  const evalTrend = prevTrue > 0 ? ((latestTrue - prevTrue) / prevTrue) * 100 : 0;

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-secondary-900 dark:text-secondary-50">
              Flag Analytics
            </h1>
            <div className="mt-1 flex items-center gap-2">
              <code className="rounded-md bg-secondary-100 dark:bg-secondary-800 px-2 py-0.5 text-xs font-mono text-secondary-600 dark:text-secondary-400">
                new_checkout_flow
              </code>
              <ConfidenceBadge level="high" />
            </div>
          </div>
          <button
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium",
              "border border-secondary-200 dark:border-secondary-700",
              "text-secondary-700 dark:text-secondary-300",
              "hover:bg-secondary-50 dark:hover:bg-secondary-800",
              "active:scale-[0.98] transition-all duration-150"
            )}
            style={{ transitionTimingFunction: SPRING }}
          >
            <Export weight="bold" className="h-4 w-4" />
            Export Data
          </button>
        </div>

        {/* Top stats row */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total Evaluations",
              value: totalEvals.toLocaleString(),
              trend: evalTrend,
              icon: Lightning,
            },
            {
              label: "True Rate",
              value: `${Math.round((latestTrue / (latestTrue + EVAL_DATA[EVAL_DATA.length - 1].falseCount)) * 100)}%`,
              trend: 5.2,
              icon: TrendUp,
            },
            {
              label: "Unique Users",
              value: "35,142",
              trend: 12.8,
              icon: Users,
            },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className={cn(
                  "rounded-xl border border-secondary-200 dark:border-secondary-800",
                  "bg-white dark:bg-secondary-900 p-5",
                  "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30"
                )}
                style={{
                  animationDelay: `${i * STAGGER_MS}ms`,
                  animationFillMode: "backwards",
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400">
                    {stat.label}
                  </span>
                  <Icon className="h-4 w-4 text-secondary-400" />
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold tabular-nums text-secondary-900 dark:text-secondary-50">
                    {stat.value}
                  </span>
                  <DeltaBadge delta={stat.trend} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Evaluation chart */}
        <div
          className={cn(
            "rounded-xl border border-secondary-200 dark:border-secondary-800",
            "bg-white dark:bg-secondary-900",
            "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30"
          )}
          style={{ animationDelay: `${STAGGER_MS * 3}ms`, animationFillMode: "backwards" }}
        >
          <div className="flex items-center justify-between border-b border-secondary-100 dark:border-secondary-800 px-5 py-3">
            <div className="flex items-center gap-2">
              <ChartLine className="h-4 w-4 text-secondary-400" />
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
                Evaluations Over Time
              </h3>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full bg-primary-500 dark:bg-primary-400" />
                <span className="text-secondary-500 dark:text-secondary-400">True</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full bg-secondary-400 dark:bg-secondary-500 border-dashed" />
                <span className="text-secondary-500 dark:text-secondary-400">False</span>
              </span>
            </div>
          </div>
          <div className="p-5">
            <EvalChart data={EVAL_DATA} />
          </div>
        </div>

        {/* A/B comparison */}
        <div
          className={cn(
            "rounded-xl border border-secondary-200 dark:border-secondary-800",
            "bg-white dark:bg-secondary-900",
            "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30"
          )}
          style={{ animationDelay: `${STAGGER_MS * 4}ms`, animationFillMode: "backwards" }}
        >
          <div className="flex items-center gap-2 border-b border-secondary-100 dark:border-secondary-800 px-5 py-3">
            <Flag className="h-4 w-4 text-secondary-400" />
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
              A/B Comparison
            </h3>
          </div>
          <div className="p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              {METRICS.map((m, i) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-secondary-100 dark:border-secondary-800 p-4"
                  style={{
                    animationDelay: `${(STAGGER_MS * 4) + (i * 30)}ms`,
                    animationFillMode: "backwards",
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400">
                      {m.label}
                    </span>
                    <DeltaBadge delta={m.delta} />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-primary-500 dark:text-primary-400 font-medium mb-0.5">
                        Flag ON
                      </p>
                      <p className="text-lg font-bold tabular-nums text-secondary-900 dark:text-secondary-50">
                        {m.flagOn}
                      </p>
                    </div>
                    <div className="h-8 w-px bg-secondary-200 dark:bg-secondary-700" />
                    <div className="flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-secondary-400 font-medium mb-0.5">
                        Flag OFF
                      </p>
                      <p className="text-lg font-bold tabular-nums text-secondary-500 dark:text-secondary-400">
                        {m.flagOff}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom row: distribution + environment */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* User distribution */}
          <div
            className={cn(
              "rounded-xl border border-secondary-200 dark:border-secondary-800",
              "bg-white dark:bg-secondary-900 p-5",
              "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30"
            )}
            style={{ animationDelay: `${STAGGER_MS * 5}ms`, animationFillMode: "backwards" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-secondary-400" />
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
                User Distribution
              </h3>
            </div>
            <div className="flex items-center gap-6">
              <PieChart segments={DISTRIBUTION.map((d) => ({ value: d.value, fill: d.fill }))} />
              <div className="space-y-2">
                {DISTRIBUTION.map((d) => (
                  <div key={d.label} className="flex items-center gap-2">
                    <span className={cn("h-3 w-3 rounded-sm", d.fill)} />
                    <span className="text-sm text-secondary-600 dark:text-secondary-400">
                      {d.label}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-secondary-900 dark:text-secondary-50">
                      {d.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Environment breakdown */}
          <div
            className={cn(
              "rounded-xl border border-secondary-200 dark:border-secondary-800",
              "bg-white dark:bg-secondary-900 p-5",
              "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30"
            )}
            style={{ animationDelay: `${STAGGER_MS * 5}ms`, animationFillMode: "backwards" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Globe className="h-4 w-4 text-secondary-400" />
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
                Environment Breakdown
              </h3>
            </div>
            <div className="space-y-3">
              {ENV_BREAKDOWN.map((eb) => (
                <div key={eb.env} className="flex items-center gap-3">
                  <div className="flex items-center gap-2 min-w-[100px]">
                    <span className={cn("h-2 w-2 rounded-full", ENV_STYLES[eb.env].dot)} />
                    <span className="text-sm font-medium text-secondary-900 dark:text-secondary-50 capitalize">
                      {eb.env}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="h-2 rounded-full bg-secondary-200 dark:bg-secondary-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary-500 dark:bg-primary-400 transition-all duration-500"
                        style={{
                          width: `${(eb.evaluations / ENV_BREAKDOWN[0].evaluations) * 100}%`,
                          transitionTimingFunction: SPRING,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs font-medium tabular-nums text-secondary-600 dark:text-secondary-400 min-w-[70px] text-right">
                    {eb.evaluations.toLocaleString()}
                  </span>
                  <span className={cn(
                    "text-xs font-medium tabular-nums min-w-[40px] text-right",
                    eb.trueRate === 100
                      ? "text-success-600 dark:text-success-400"
                      : "text-primary-600 dark:text-primary-400"
                  )}>
                    {eb.trueRate}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
