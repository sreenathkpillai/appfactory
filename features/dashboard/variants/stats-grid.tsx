"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Stats Grid Dashboard Variant — Production Grade
 *
 * Linear/Vercel-quality dashboard combining:
 * - Header with greeting, date, and system status pill
 * - Four stat cards with per-card accent colors, animated counters,
 *   trend indicators, and inline sparkline bar charts
 * - SVG area chart with animated path draw and gradient fill
 * - Timeline-style activity feed with user avatars and connector lines
 *
 * Self-contained: all data is demo/placeholder, no API calls.
 * Intended as a Next.js page at /dashboard — fills flex-1 inside the portal layout.
 *
 * data-testid attributes:
 *   dashboard-container, dashboard-stats, dashboard-stat-card
 *
 * Token dependencies (design-system feature):
 *   bg-surface, bg-surface-hover, border-border, text-text-primary,
 *   text-text-secondary, text-text-muted, text-success, text-error,
 *   bg-primary-500/*, bg-secondary-500/*, bg-accent-500/*
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SparkPoint {
  value: number;
}

interface DashboardStat {
  label: string;
  value: number;
  /** Formatted suffix appended after the animated number, e.g. "%" */
  suffix?: string;
  icon: "users" | "activity" | "database" | "clock" | "chart" | "check";
  trend: string;
  trendDirection: "up" | "down" | "neutral";
  /** Which color token family to use for this card's accent */
  accent: "primary" | "secondary" | "accent" | "warning";
  spark: SparkPoint[];
}

interface ChartPoint {
  label: string;
  value: number;
}

interface ActivityItem {
  id: string;
  action: "created" | "updated" | "deleted" | "commented" | "archived";
  subject: string;
  description?: string;
  user: { name: string; initials: string };
  timestamp: string;
  model?: string;
}

// ---------------------------------------------------------------------------
// Demo data
// ---------------------------------------------------------------------------

const STATS: DashboardStat[] = [
  {
    label: "Total Users",
    value: 1284,
    icon: "users",
    trend: "+12%",
    trendDirection: "up",
    accent: "primary",
    spark: [
      { value: 60 }, { value: 75 }, { value: 70 }, { value: 85 },
      { value: 90 }, { value: 88 }, { value: 100 },
    ],
  },
  {
    label: "Active Sessions",
    value: 342,
    icon: "activity",
    trend: "+5%",
    trendDirection: "up",
    accent: "secondary",
    spark: [
      { value: 50 }, { value: 60 }, { value: 55 }, { value: 70 },
      { value: 65 }, { value: 75 }, { value: 80 },
    ],
  },
  {
    label: "Total Records",
    value: 8921,
    icon: "database",
    trend: "+23%",
    trendDirection: "up",
    accent: "accent",
    spark: [
      { value: 40 }, { value: 55 }, { value: 65 }, { value: 60 },
      { value: 80 }, { value: 90 }, { value: 100 },
    ],
  },
  {
    label: "Pending Actions",
    value: 17,
    icon: "clock",
    trend: "-3%",
    trendDirection: "down",
    accent: "warning",
    spark: [
      { value: 80 }, { value: 70 }, { value: 75 }, { value: 60 },
      { value: 55 }, { value: 50 }, { value: 45 },
    ],
  },
];

const CHART_DATA: ChartPoint[] = [
  { label: "Mon", value: 120 },
  { label: "Tue", value: 185 },
  { label: "Wed", value: 160 },
  { label: "Thu", value: 230 },
  { label: "Fri", value: 290 },
  { label: "Sat", value: 210 },
  { label: "Sun", value: 265 },
];

const ACTIVITY: ActivityItem[] = [
  {
    id: "1",
    action: "created",
    subject: "New user registered",
    description: "jane.doe@example.com joined via credentials",
    user: { name: "System", initials: "SY" },
    timestamp: "2 minutes ago",
    model: "User",
  },
  {
    id: "2",
    action: "updated",
    subject: "Invoice #4521 modified",
    description: "Status changed from draft to pending",
    user: { name: "Alex Chen", initials: "AC" },
    timestamp: "18 minutes ago",
    model: "Invoice",
  },
  {
    id: "3",
    action: "commented",
    subject: "Note on Project Alpha",
    description: "Milestone 2 deliverables reviewed and approved",
    user: { name: "Sam Rivera", initials: "SR" },
    timestamp: "42 minutes ago",
    model: "Project",
  },
  {
    id: "4",
    action: "deleted",
    subject: "Draft entry removed",
    description: "Unused template cleaned up",
    user: { name: "Alex Chen", initials: "AC" },
    timestamp: "1 hour ago",
    model: "Template",
  },
  {
    id: "5",
    action: "created",
    subject: "Monthly report generated",
    description: "Analytics export completed for March 2026",
    user: { name: "System", initials: "SY" },
    timestamp: "3 hours ago",
    model: "Report",
  },
];

// ---------------------------------------------------------------------------
// Color accent maps — surface, icon, and text class groups per accent token
// ---------------------------------------------------------------------------

const ACCENT_CLASSES: Record<
  DashboardStat["accent"],
  { bg: string; text: string; ring: string; bar: string }
> = {
  primary: {
    bg: "bg-primary-500/10",
    text: "text-primary-500",
    ring: "ring-primary-500/20",
    bar: "bg-primary-500",
  },
  secondary: {
    bg: "bg-secondary-500/10",
    text: "text-secondary-500",
    ring: "ring-secondary-500/20",
    bar: "bg-secondary-500",
  },
  accent: {
    bg: "bg-accent-500/10",
    text: "text-accent-500",
    ring: "ring-accent-500/20",
    bar: "bg-accent-500",
  },
  // Warning uses amber — mapped via the accent-500 slot when users configure a warm accent,
  // but expressed here with opacity-adjusted primary so the token system stays consistent.
  warning: {
    bg: "bg-primary-500/10",
    text: "text-text-secondary",
    ring: "ring-border",
    bar: "bg-text-muted",
  },
};

// ---------------------------------------------------------------------------
// Action config for activity feed
// ---------------------------------------------------------------------------

const ACTION_CONFIG: Record<
  ActivityItem["action"],
  { label: string; colorClass: string }
> = {
  created: { label: "Created", colorClass: "bg-success/10 text-success" },
  updated: { label: "Updated", colorClass: "bg-primary-500/10 text-primary-500" },
  deleted: { label: "Deleted", colorClass: "bg-error/10 text-error" },
  commented: { label: "Commented", colorClass: "bg-secondary-500/10 text-secondary-500" },
  archived: { label: "Archived", colorClass: "bg-text-muted/10 text-text-muted" },
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/**
 * Animated counter using requestAnimationFrame with ease-out-cubic easing.
 * Accepts a delay in ms so cards can cascade their animations.
 */
function AnimatedCounter({
  target,
  suffix = "",
  duration = 1200,
  delay = 0,
}: {
  target: number;
  suffix?: string;
  duration?: number;
  delay?: number;
}) {
  const [count, setCount] = useState(0);
  const frameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    startTimeRef.current = null;

    function animate(timestamp: number) {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic: decelerates as it approaches the target
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    }

    delayTimerRef.current = setTimeout(() => {
      frameRef.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration, delay]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

/** Trend badge — up/down arrow + percentage string */
function TrendBadge({
  trend,
  direction,
}: {
  trend: string;
  direction: "up" | "down" | "neutral";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium",
        direction === "up" && "bg-success/10 text-success",
        direction === "down" && "bg-error/10 text-error",
        direction === "neutral" && "bg-surface-hover text-text-muted"
      )}
    >
      {direction === "up" && (
        <svg
          className="h-3 w-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
        </svg>
      )}
      {direction === "down" && (
        <svg
          className="h-3 w-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 4.5l-15 15m0 0h11.25m-11.25 0V8.25" />
        </svg>
      )}
      {trend}
    </span>
  );
}

/** Inline sparkline — 7 vertical bars, normalized to the series max */
function Sparkline({ points, barClass }: { points: SparkPoint[]; barClass: string }) {
  if (points.length === 0) return null;
  const max = Math.max(...points.map((p) => p.value));
  return (
    <div className="flex h-8 items-end gap-0.5" aria-hidden="true">
      {points.map((p, i) => {
        const pct = max > 0 ? (p.value / max) * 100 : 0;
        return (
          <div
            key={i}
            className={cn("w-1.5 rounded-sm opacity-70 transition-all", barClass)}
            style={{ height: `${Math.max(pct, 8)}%` }}
          />
        );
      })}
    </div>
  );
}

/** Stat card icon — inline SVG set, no external dependency */
function StatIcon({ type }: { type: DashboardStat["icon"] }) {
  const cls = "h-5 w-5";
  switch (type) {
    case "users":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      );
    case "activity":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
        </svg>
      );
    case "database":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
        </svg>
      );
    case "clock":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "chart":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
        </svg>
      );
    case "check":
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
  }
}

/** Single stat card */
function StatCard({ stat, index }: { stat: DashboardStat; index: number }) {
  const colors = ACCENT_CLASSES[stat.accent];
  // Stagger counter animation: 0ms, 100ms, 200ms, 300ms
  const counterDelay = index * 100;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-surface p-5",
        "border-border transition-all duration-200",
        "hover:shadow-lg hover:-translate-y-0.5",
        "ring-1 ring-inset",
        colors.ring
      )}
      data-testid="dashboard-stat-card"
    >
      {/* Subtle gradient wash in the top-right corner — low opacity, dark-mode safe */}
      <div
        className={cn(
          "pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full blur-2xl opacity-40",
          colors.bg
        )}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between">
        {/* Icon */}
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg",
            colors.bg,
            colors.text
          )}
        >
          <StatIcon type={stat.icon} />
        </div>

        {/* Trend badge */}
        <TrendBadge trend={stat.trend} direction={stat.trendDirection} />
      </div>

      <div className="relative mt-4 space-y-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
            {stat.label}
          </p>
          <p className={cn("mt-1 text-3xl font-bold tracking-tight", "text-text-primary")}>
            <AnimatedCounter
              target={stat.value}
              suffix={stat.suffix}
              delay={counterDelay}
            />
          </p>
        </div>

        {/* Sparkline */}
        <Sparkline points={stat.spark} barClass={colors.bar} />
      </div>
    </div>
  );
}

/** SVG area chart with animated path draw on mount */
function AreaChart({ data }: { data: ChartPoint[] }) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Trigger the CSS animation after a short delay so the page settle first
    const t = setTimeout(() => setReady(true), 200);
    return () => clearTimeout(t);
  }, []);

  if (data.length < 2) return null;

  const viewW = 600;
  const viewH = 180;
  const pad = { top: 16, right: 16, bottom: 28, left: 12 };
  const chartW = viewW - pad.left - pad.right;
  const chartH = viewH - pad.top - pad.bottom;

  const maxVal = Math.max(...data.map((d) => d.value));
  const minVal = Math.min(...data.map((d) => d.value));
  const range = maxVal - minVal || 1;

  const pts = data.map((d, i) => ({
    x: pad.left + (i / (data.length - 1)) * chartW,
    y: pad.top + chartH - ((d.value - minVal) / range) * chartH,
    label: d.label,
    value: d.value,
  }));

  // Smooth cubic bezier path
  function buildSmoothPath(points: typeof pts): string {
    return points.reduce((acc, p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = points[i - 1];
      const cpX = (prev.x + p.x) / 2;
      return `${acc} C ${cpX} ${prev.y}, ${cpX} ${p.y}, ${p.x} ${p.y}`;
    }, "");
  }

  const linePath = buildSmoothPath(pts);
  const lastPt = pts[pts.length - 1];
  const firstPt = pts[0];
  const areaPath = `${linePath} L ${lastPt.x} ${pad.top + chartH} L ${firstPt.x} ${pad.top + chartH} Z`;

  // Approximate total path length for stroke-dasharray animation
  // We use a conservative estimate — the animation just needs to be longer than the path
  const pathLen = chartW * 1.4;

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      className="w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Weekly activity area chart"
    >
      <defs>
        <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
          {/* currentColor is applied via class; fallback fill uses primary token */}
          <stop offset="0%" stopOpacity="0.18" className="stop-primary-500" stopColor="var(--color-primary-500, #6366f1)" />
          <stop offset="100%" stopOpacity="0" stopColor="var(--color-primary-500, #6366f1)" />
        </linearGradient>
      </defs>

      {/* Horizontal grid lines */}
      {[0, 0.33, 0.67, 1].map((pct) => {
        const y = pad.top + chartH * (1 - pct);
        return (
          <line
            key={pct}
            x1={pad.left}
            y1={y}
            x2={viewW - pad.right}
            y2={y}
            className="stroke-border"
            strokeWidth={0.75}
            strokeDasharray="4 6"
            aria-hidden="true"
          />
        );
      })}

      {/* Area fill */}
      <path d={areaPath} fill="url(#area-gradient)" />

      {/* Animated line */}
      <path
        ref={pathRef}
        d={linePath}
        className="stroke-primary-500"
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: pathLen,
          strokeDashoffset: ready ? 0 : pathLen,
          transition: ready ? "stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)" : "none",
        }}
      />

      {/* Data point dots */}
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={3.5}
          className="fill-primary-500"
          style={{
            opacity: ready ? 1 : 0,
            transition: `opacity 0.2s ease ${0.8 + i * 0.05}s`,
          }}
        />
      ))}

      {/* X-axis labels */}
      {pts.map((p, i) => (
        <text
          key={i}
          x={p.x}
          y={viewH - 6}
          textAnchor="middle"
          fontSize={10}
          className="fill-text-muted"
          aria-hidden="true"
        >
          {p.label}
        </text>
      ))}
    </svg>
  );
}

/** User avatar with initials */
function Avatar({ initials }: { initials: string }) {
  return (
    <div
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-500/10 text-[11px] font-semibold text-primary-500"
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

/** Single activity feed row */
function ActivityRow({
  item,
  isLast,
}: {
  item: ActivityItem;
  isLast: boolean;
}) {
  const config = ACTION_CONFIG[item.action] ?? ACTION_CONFIG.created;

  return (
    <div className="relative flex gap-3">
      {/* Connector line running from this avatar to the next */}
      {!isLast && (
        <div
          className="absolute left-3.5 top-7 bottom-0 w-px bg-border"
          aria-hidden="true"
        />
      )}

      <Avatar initials={item.user.initials} />

      <div className="min-w-0 flex-1 pb-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-medium text-text-primary">
            {item.user.name}
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium",
              config.colorClass
            )}
          >
            {config.label}
          </span>
          {item.model && (
            <span className="rounded bg-surface-hover px-1.5 py-0.5 text-xs text-text-muted">
              {item.model}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-sm text-text-secondary">{item.subject}</p>
        {item.description && (
          <p className="mt-0.5 text-xs text-text-muted line-clamp-1">
            {item.description}
          </p>
        )}
        <time className="mt-1 block text-xs text-text-muted" dateTime={item.timestamp}>
          {item.timestamp}
        </time>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page header helpers
// ---------------------------------------------------------------------------

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatHeaderDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

// ---------------------------------------------------------------------------
// Root dashboard layout
// ---------------------------------------------------------------------------

function StatsGridDashboard() {
  return (
    <div className="flex w-full flex-col gap-8 p-6 sm:p-8" data-testid="dashboard-container">

      {/* ------------------------------------------------------------------ */}
      {/* Page header                                                          */}
      {/* ------------------------------------------------------------------ */}
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>{formatHeaderDate()}</span>
            <span aria-hidden="true">&middot;</span>
            {/* System status pill */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-0.5 text-xs">
              <span
                className="h-1.5 w-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              All systems operational
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {getGreeting()}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Here is an overview of your application.
          </p>
        </div>

        {/* Quick-glance aggregate — visible sm+ */}
        <div className="hidden items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 sm:flex">
          <svg
            className="h-4 w-4 text-text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
          </svg>
          <span className="text-xs text-text-secondary">
            <span className="font-semibold text-text-primary">+23%</span> this week
          </span>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Stat cards                                                           */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">Key metrics</h2>
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          data-testid="dashboard-stats"
        >
          {STATS.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Chart + Activity — two-column below lg, stacked on mobile           */}
      {/* ------------------------------------------------------------------ */}
      <section
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        aria-label="Weekly activity and recent events"
      >
        {/* Area chart — spans 2 of 3 columns on desktop */}
        <div className="flex flex-col rounded-xl border border-border bg-surface lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-text-primary">Weekly Activity</h2>
              <p className="mt-0.5 text-xs text-text-muted">Sessions over the last 7 days</p>
            </div>
            <span className="rounded-full bg-primary-500/10 px-2.5 py-1 text-xs font-medium text-primary-500">
              +18% vs prior week
            </span>
          </div>
          <div className="flex-1 px-5 py-4">
            <div className="h-44">
              <AreaChart data={CHART_DATA} />
            </div>
          </div>
          {/* Chart footer — value range summary */}
          <div className="flex items-center justify-between border-t border-border px-5 py-3">
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <div className="h-2.5 w-2.5 rounded-sm bg-primary-500/60" aria-hidden="true" />
              Sessions
            </div>
            <span className="text-xs text-text-muted">
              Peak: <span className="font-medium text-text-secondary">290</span>
            </span>
          </div>
        </div>

        {/* Activity feed — spans 1 column */}
        <div className="flex flex-col rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-text-primary">Recent Activity</h2>
              <p className="mt-0.5 text-xs text-text-muted">Last {ACTIVITY.length} events</p>
            </div>
            {/* Live indicator */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
              </span>
              Live
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div aria-label="Activity timeline" role="list">
              {ACTIVITY.map((item, i) => (
                <div key={item.id} role="listitem">
                  <ActivityRow item={item} isLast={i === ACTIVITY.length - 1} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Page-compatible default export — no custom props (Next.js strict page validation) */
export default function DashboardPage() {
  return <StatsGridDashboard />;
}
