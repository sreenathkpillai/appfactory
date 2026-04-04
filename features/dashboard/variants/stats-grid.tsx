"use client";

import * as React from "react";
import {
  CurrencyDollar,
  Users,
  ShoppingCart,
  TrendUp,
  ArrowUp,
  ArrowDown,
  Bell,
  UserCircle,
  Package,
  CreditCard,
  ChartLineUp,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DashboardProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes countUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes drawIn{0%{stroke-dashoffset:600}100%{stroke-dashoffset:0}}
@keyframes gradientFade{0%{opacity:0}100%{opacity:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.6}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const STATS = [
  { label: "Revenue", value: 48293, prefix: "$", suffix: "", trend: 12.4, up: true, icon: CurrencyDollar, accent: "accent" },
  { label: "Active Users", value: 2847, prefix: "", suffix: "", trend: 8.1, up: true, icon: Users, accent: "secondary" },
  { label: "Orders", value: 1463, prefix: "", suffix: "", trend: -3.2, up: false, icon: ShoppingCart, accent: "accent" },
  { label: "Growth", value: 23.7, prefix: "", suffix: "%", trend: 5.9, up: true, icon: TrendUp, accent: "secondary" },
] as const;

const ACTIVITY = [
  { name: "Amara Chen", action: "completed order #4821", time: "3 min ago", icon: Package },
  { name: "David Okafor", action: "upgraded to Pro plan", time: "12 min ago", icon: CreditCard },
  { name: "Priya Sharma", action: "created new campaign", time: "28 min ago", icon: ChartLineUp },
  { name: "Marcus Johnson", action: "invited 3 team members", time: "1 hr ago", icon: Users },
  { name: "Sofia Reyes", action: "submitted feedback report", time: "2 hr ago", icon: Bell },
];

const CHART_PATH = "M0,120 C40,110 60,95 100,80 C140,65 160,90 200,70 C240,50 260,60 300,45 C340,30 360,55 400,35 C440,15 460,25 500,20 C540,15 560,30 600,10";

/* ------------------------------------------------------------------ */
/*  Animated Counter                                                   */
/* ------------------------------------------------------------------ */

function AnimatedCounter({ value, prefix, suffix }: { value: number; prefix: string; suffix: string }) {
  const [display, setDisplay] = React.useState(0);
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const isDecimal = value % 1 !== 0;
    const duration = 1200;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(isDecimal ? parseFloat((eased * value).toFixed(1)) : Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{display.toLocaleString()}{suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DashboardStatsGrid({ appName = "Dashboard" }: DashboardProps) {
  return (
    <div
      data-testid="dashboard"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-6xl mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50 font-[Geist,Outfit,system-ui]">
          {appName}
        </h1>
        <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
          Here&apos;s what&apos;s happening across your platform today.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STATS.map((stat, i) => {
          const Icon = stat.icon;
          const borderColor = stat.accent === "accent"
            ? "border-l-accent-500 dark:border-l-accent-400"
            : "border-l-secondary-500 dark:border-l-secondary-400";
          const iconBg = stat.accent === "accent"
            ? "bg-accent-100 dark:bg-accent-900/40 text-accent-600 dark:text-accent-400"
            : "bg-secondary-100 dark:bg-secondary-900/40 text-secondary-600 dark:text-secondary-400";

          return (
            <div
              key={stat.label}
              className={`relative rounded-xl border-l-4 ${borderColor} bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 [transition-timing-function:${SPRING}]`}
              style={{ animation: `fadeInUp 0.5s ${SPRING} ${100 + i * 80}ms both` }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400">
                  {stat.label}
                </span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBg}`}>
                  <Icon weight="duotone" className="w-4 h-4" />
                </div>
              </div>
              <div
                className="text-2xl font-bold text-primary-900 dark:text-primary-50"
                style={{ animation: `countUp 0.8s ${SPRING} ${300 + i * 80}ms both` }}
              >
                <AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              </div>
              <div className="mt-2 flex items-center gap-1">
                {stat.up ? (
                  <ArrowUp weight="bold" className="w-3.5 h-3.5 text-accent-500 dark:text-accent-400" />
                ) : (
                  <ArrowDown weight="bold" className="w-3.5 h-3.5 text-error-500 dark:text-error-400" />
                )}
                <span className={`text-xs font-medium ${stat.up ? "text-accent-600 dark:text-accent-400" : "text-error-600 dark:text-error-400"}`}>
                  {Math.abs(stat.trend)}%
                </span>
                <span className="text-xs text-primary-400 dark:text-primary-500">vs last month</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Area Chart */}
      <div
        className="mx-auto max-w-6xl rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6 mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 500ms both` }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100">Revenue Trend</h2>
          <span className="text-xs text-primary-400 dark:text-primary-500">Last 30 days</span>
        </div>
        <svg viewBox="0 0 600 140" className="w-full h-40" preserveAspectRatio="none">
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="[stop-color:var(--color-accent-500)]" stopOpacity="0.3" />
              <stop offset="100%" className="[stop-color:var(--color-accent-500)]" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d={`${CHART_PATH} L600,140 L0,140 Z`}
            fill="url(#chartGrad)"
            style={{ animation: `gradientFade 1s ${SPRING} 800ms both` }}
          />
          <path
            d={CHART_PATH}
            fill="none"
            className="stroke-accent-500 dark:stroke-accent-400"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="600"
            style={{ animation: `drawIn 1.5s ${SPRING} 600ms both` }}
          />
        </svg>
      </div>

      {/* Activity Timeline */}
      <div
        className="mx-auto max-w-6xl rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 700ms both` }}
      >
        <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-5">Recent Activity</h2>
        <div className="space-y-4">
          {ACTIVITY.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className="flex items-start gap-3 group"
                style={{ animation: `fadeInUp 0.4s ${SPRING} ${800 + i * 100}ms both` }}
              >
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-800 flex items-center justify-center">
                  <UserCircle weight="fill" className="w-9 h-9 text-primary-400 dark:text-primary-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-primary-800 dark:text-primary-200">
                    <span className="font-medium">{item.name}</span>{" "}
                    <span className="text-primary-500 dark:text-primary-400">{item.action}</span>
                  </p>
                  <p className="text-xs text-primary-400 dark:text-primary-500 mt-0.5">{item.time}</p>
                </div>
                <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-primary-50 dark:bg-primary-800/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Icon weight="regular" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
