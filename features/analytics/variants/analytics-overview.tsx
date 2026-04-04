"use client";

import * as React from "react";
import {
  ChartBar,
  ChartLineUp,
  TrendUp,
  TrendDown,
  CalendarBlank,
  Export,
  Users,
  CurrencyDollar,
  ShoppingCart,
  Eye,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AnalyticsProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes countUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes drawIn{0%{stroke-dashoffset:800}100%{stroke-dashoffset:0}}
@keyframes gradientFade{0%{opacity:0}100%{opacity:1}}
@keyframes donutDraw{0%{stroke-dashoffset:251}100%{stroke-dashoffset:var(--dash-target)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DATE_RANGES = ["7d", "30d", "90d", "12m", "Custom"] as const;

const KPIS = [
  { label: "Total Revenue", value: 127450, prefix: "$", suffix: "", trend: 14.2, up: true, icon: CurrencyDollar, sparkline: [30, 45, 35, 55, 48, 62, 70] },
  { label: "Page Views", value: 284710, prefix: "", suffix: "", trend: 8.7, up: true, icon: Eye, sparkline: [40, 38, 52, 49, 58, 55, 65] },
  { label: "Active Users", value: 12847, prefix: "", suffix: "", trend: 3.1, up: true, icon: Users, sparkline: [25, 32, 28, 35, 40, 38, 45] },
  { label: "Conversions", value: 3642, prefix: "", suffix: "", trend: -2.4, up: false, icon: ShoppingCart, sparkline: [50, 45, 48, 42, 38, 40, 35] },
] as const;

const CHART_POINTS = [
  { x: 0, y: 120 }, { x: 50, y: 105 }, { x: 100, y: 85 }, { x: 150, y: 92 },
  { x: 200, y: 68 }, { x: 250, y: 72 }, { x: 300, y: 55 }, { x: 350, y: 48 },
  { x: 400, y: 60 }, { x: 450, y: 38 }, { x: 500, y: 42 }, { x: 550, y: 25 },
  { x: 600, y: 18 },
];

const CHART_PATH = CHART_POINTS.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");

const DONUT_SEGMENTS = [
  { label: "Direct", pct: 38, color: "var(--color-accent-500)" },
  { label: "Organic", pct: 27, color: "var(--color-secondary-500)" },
  { label: "Referral", pct: 20, color: "var(--color-tertiary-500)" },
  { label: "Social", pct: 15, color: "var(--color-primary-400)" },
];

const TOP_ITEMS = [
  { name: "/landing-page", views: 12480, change: 12.3 },
  { name: "/pricing", views: 8930, change: 8.1 },
  { name: "/features", views: 6720, change: -2.4 },
  { name: "/blog/getting-started", views: 5410, change: 15.7 },
  { name: "/docs/api-reference", views: 4890, change: 6.9 },
];

/* ------------------------------------------------------------------ */
/*  Sparkline                                                          */
/* ------------------------------------------------------------------ */

function Sparkline({ data, up }: { data: readonly number[]; up: boolean }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 60;
  const h = 24;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="flex-shrink-0">
      <polyline
        points={points}
        fill="none"
        className={up ? "stroke-accent-500 dark:stroke-accent-400" : "stroke-error-500 dark:stroke-error-400"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Animated Counter                                                   */
/* ------------------------------------------------------------------ */

function AnimatedCounter({ value, prefix, suffix }: { value: number; prefix: string; suffix: string }) {
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    const duration = 1400;
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [value]);

  return (
    <span className="tabular-nums">
      {prefix}{display.toLocaleString()}{suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AnalyticsOverview({ appName = "Analytics" }: AnalyticsProps) {
  const [range, setRange] = React.useState<string>("30d");

  return (
    <div
      data-testid="analytics-page"
      className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50/30 to-primary-100 dark:from-primary-950 dark:via-secondary-950/20 dark:to-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-6xl mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50 flex items-center gap-2">
            <ChartBar weight="duotone" className="w-6 h-6 text-accent-500" />
            {appName}
          </h1>
          <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
            Track performance, identify trends, and make data-driven decisions.
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-500 hover:bg-accent-600 text-white text-sm font-medium transition-colors duration-200 self-start">
          <Export weight="bold" className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Date Range Selector */}
      <div
        className="mx-auto max-w-6xl mb-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 100ms both` }}
      >
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-primary-100/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60">
          <CalendarBlank weight="duotone" className="w-4 h-4 text-primary-400 dark:text-primary-500 ml-2" />
          {DATE_RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                range === r
                  ? "bg-white dark:bg-primary-800 text-primary-900 dark:text-primary-50 shadow-sm"
                  : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {KPIS.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="relative rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
              style={{ animation: `fadeInUp 0.5s ${SPRING} ${150 + i * 80}ms both` }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400">
                  {kpi.label}
                </span>
                <div className="w-8 h-8 rounded-lg bg-accent-100 dark:bg-accent-900/40 flex items-center justify-center">
                  <Icon weight="duotone" className="w-4 h-4 text-accent-600 dark:text-accent-400" />
                </div>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <div
                    className="text-2xl font-bold text-primary-900 dark:text-primary-50"
                    style={{ animation: `countUp 0.8s ${SPRING} ${350 + i * 80}ms both` }}
                  >
                    <AnimatedCounter value={kpi.value} prefix={kpi.prefix} suffix={kpi.suffix} />
                  </div>
                  <div className="mt-1.5 flex items-center gap-1">
                    {kpi.up ? (
                      <TrendUp weight="bold" className="w-3.5 h-3.5 text-accent-500 dark:text-accent-400" />
                    ) : (
                      <TrendDown weight="bold" className="w-3.5 h-3.5 text-error-500 dark:text-error-400" />
                    )}
                    <span className={`text-xs font-medium ${kpi.up ? "text-accent-600 dark:text-accent-400" : "text-error-600 dark:text-error-400"}`}>
                      {Math.abs(kpi.trend)}%
                    </span>
                  </div>
                </div>
                <Sparkline data={kpi.sparkline} up={kpi.up} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Line Chart */}
      <div
        className="mx-auto max-w-6xl rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6 mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 500ms both` }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 flex items-center gap-2">
            <ChartLineUp weight="duotone" className="w-4 h-4 text-accent-500" />
            Revenue Over Time
          </h2>
          <span className="text-xs text-primary-400 dark:text-primary-500">Last {range}</span>
        </div>
        <svg viewBox="0 0 600 140" className="w-full h-44" preserveAspectRatio="none">
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="[stop-color:var(--color-accent-500)]" stopOpacity="0.25" />
              <stop offset="100%" className="[stop-color:var(--color-accent-500)]" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {/* Grid lines */}
          {[0, 35, 70, 105, 140].map((y) => (
            <line key={y} x1="0" y1={y} x2="600" y2={y} className="stroke-primary-200/40 dark:stroke-primary-700/30" strokeWidth="0.5" />
          ))}
          {/* Area fill */}
          <path
            d={`${CHART_PATH} L600,140 L0,140 Z`}
            fill="url(#areaGrad)"
            style={{ animation: `gradientFade 1s ${SPRING} 800ms both` }}
          />
          {/* Line */}
          <path
            d={CHART_PATH}
            fill="none"
            className="stroke-accent-500 dark:stroke-accent-400"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="800"
            style={{ animation: `drawIn 1.8s ${SPRING} 600ms both` }}
          />
          {/* Data points */}
          {CHART_POINTS.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="3"
              className="fill-accent-500 dark:fill-accent-400"
              style={{ animation: `gradientFade 0.4s ${SPRING} ${900 + i * 60}ms both` }}
            />
          ))}
        </svg>
      </div>

      {/* Two-column: Donut + Top Items */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 700ms both` }}
        >
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-6">Traffic Sources</h2>
          <div className="flex items-center gap-8">
            <svg width="140" height="140" viewBox="0 0 100 100" className="flex-shrink-0">
              {DONUT_SEGMENTS.reduce<{ elements: React.ReactNode[]; offset: number }>(
                (acc, seg, i) => {
                  const circumference = 2 * Math.PI * 40;
                  const dash = (seg.pct / 100) * circumference;
                  const gap = circumference - dash;
                  acc.elements.push(
                    <circle
                      key={seg.label}
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeDasharray={`${dash} ${gap}`}
                      strokeDashoffset={-acc.offset}
                      strokeLinecap="round"
                      transform="rotate(-90 50 50)"
                      style={{
                        ["--dash-target" as string]: `${circumference - dash}`,
                        animation: `donutDraw 1s ${SPRING} ${800 + i * 150}ms both`,
                      }}
                    />
                  );
                  acc.offset += dash;
                  return acc;
                },
                { elements: [], offset: 0 }
              ).elements}
              <text x="50" y="48" textAnchor="middle" className="fill-primary-900 dark:fill-primary-50 text-xs font-bold" style={{ fontSize: "12px" }}>
                100%
              </text>
              <text x="50" y="60" textAnchor="middle" className="fill-primary-400 dark:fill-primary-500" style={{ fontSize: "7px" }}>
                Total Traffic
              </text>
            </svg>
            <div className="space-y-3 flex-1">
              {DONUT_SEGMENTS.map((seg) => (
                <div key={seg.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: seg.color }} />
                    <span className="text-sm text-primary-700 dark:text-primary-300">{seg.label}</span>
                  </div>
                  <span className="text-sm font-medium text-primary-900 dark:text-primary-100">{seg.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Items */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 800ms both` }}
        >
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-5">Top Pages</h2>
          <div className="space-y-3">
            {TOP_ITEMS.map((item, i) => (
              <div
                key={item.name}
                className="flex items-center justify-between py-2 border-b border-primary-100/60 dark:border-primary-800/40 last:border-0"
                style={{ animation: `fadeInUp 0.4s ${SPRING} ${900 + i * 80}ms both` }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-medium text-primary-400 dark:text-primary-500 w-5 text-right">{i + 1}</span>
                  <span className="text-sm text-primary-800 dark:text-primary-200 truncate">{item.name}</span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-sm font-medium text-primary-900 dark:text-primary-100 tabular-nums">
                    {item.views.toLocaleString()}
                  </span>
                  <span className={`text-xs font-medium ${item.change >= 0 ? "text-accent-600 dark:text-accent-400" : "text-error-600 dark:text-error-400"}`}>
                    {item.change >= 0 ? "+" : ""}{item.change}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
