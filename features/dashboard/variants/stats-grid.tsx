"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Stats Grid Dashboard Variant
 *
 * Grid of stat cards with animated counters showing total counts for each model.
 * Clean, responsive layout with trend indicators.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - Server component passes stats array as props
 * - Each stat: { label, value, icon, trend, trendDirection }
 */

interface DashboardStat {
  label: string;
  value: number;
  icon: string;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
}

interface StatsGridProps {
  stats?: DashboardStat[];
  greeting?: string;
}

function AnimatedCounter({ target, duration = 1200 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const frameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    startTimeRef.current = null;

    function animate(timestamp: number) {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    }

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration]);

  return <span>{count.toLocaleString()}</span>;
}

function TrendIndicator({ trend, direction }: { trend: string; direction: "up" | "down" | "neutral" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium",
        direction === "up" && "text-success",
        direction === "down" && "text-error",
        direction === "neutral" && "text-text-muted"
      )}
    >
      {direction === "up" && (
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 17l5-5 5 5" />
        </svg>
      )}
      {direction === "down" && (
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 7l-5 5-5-5" />
        </svg>
      )}
      {trend}
    </span>
  );
}

const defaultStats: DashboardStat[] = [
  { label: "Total Users", value: 1284, icon: "users", trend: "+12%", trendDirection: "up" },
  { label: "Active Sessions", value: 342, icon: "activity", trend: "+5%", trendDirection: "up" },
  { label: "Total Records", value: 8921, icon: "database", trend: "+23%", trendDirection: "up" },
  { label: "Pending Actions", value: 17, icon: "clock", trend: "-3%", trendDirection: "down" },
];

function StatIcon({ type }: { type: string }) {
  const iconClass = "h-5 w-5";
  switch (type) {
    case "users":
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      );
    case "activity":
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
        </svg>
      );
    case "database":
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
        </svg>
      );
    case "clock":
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    default:
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
        </svg>
      );
  }
}

export function StatsGridDashboard({ stats = defaultStats, greeting = "Welcome back" }: StatsGridProps) {
  return (
    <div className="w-full space-y-6" data-testid="dashboard-container">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{greeting}</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Here is an overview of your application.
        </p>
      </div>

      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        data-testid="dashboard-stats"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-surface p-5 transition-shadow hover:shadow-md"
            data-testid="dashboard-stat-card"
          >
            <div className="flex items-center justify-between">
              <div className="rounded-lg bg-primary-500/10 p-2 text-primary-500">
                <StatIcon type={stat.icon} />
              </div>
              {stat.trend && stat.trendDirection && (
                <TrendIndicator trend={stat.trend} direction={stat.trendDirection} />
              )}
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-text-secondary">{stat.label}</p>
              <p className="mt-1 text-2xl font-bold text-text-primary">
                <AnimatedCounter target={stat.value} />
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Page-compatible default export (no custom props) */
export default function DashboardPage() {
  return <StatsGridDashboard />;
}
