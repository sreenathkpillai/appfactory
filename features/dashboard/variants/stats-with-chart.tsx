"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Stats with Chart Dashboard Variant
 *
 * Stat cards grid with an inline SVG line chart and activity feed sidebar.
 * Medium complexity — combines metrics overview with trend visualization.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - Server component passes stats, chartData, and recentActivity as props
 */

interface DashboardStat {
  label: string;
  value: number;
  icon: string;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
}

interface ChartDataPoint {
  label: string;
  value: number;
}

interface ActivityItem {
  id: string;
  action: string;
  subject: string;
  timestamp: string;
}

interface StatsWithChartProps {
  stats?: DashboardStat[];
  chartData?: ChartDataPoint[];
  recentActivity?: ActivityItem[];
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
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5" />
        </svg>
      );
  }
}

function SVGLineChart({ data }: { data: ChartDataPoint[] }) {
  if (data.length === 0) return null;

  const maxValue = Math.max(...data.map((d) => d.value));
  const minValue = Math.min(...data.map((d) => d.value));
  const range = maxValue - minValue || 1;

  const width = 600;
  const height = 200;
  const padding = { top: 20, right: 20, bottom: 30, left: 10 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const points = data.map((d, i) => {
    const x = padding.left + (i / (data.length - 1)) * chartWidth;
    const y = padding.top + chartHeight - ((d.value - minValue) / range) * chartHeight;
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
        const y = padding.top + chartHeight * (1 - pct);
        return (
          <line
            key={pct}
            x1={padding.left}
            y1={y}
            x2={width - padding.right}
            y2={y}
            className="stroke-border"
            strokeWidth={0.5}
            strokeDasharray="4 4"
          />
        );
      })}

      {/* Area fill */}
      <path d={areaPath} className="fill-primary-500/10" />

      {/* Line */}
      <path d={linePath} className="stroke-primary-500" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

      {/* Data points */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3} className="fill-primary-500" />
      ))}

      {/* X-axis labels */}
      {points.map((p, i) => (
        <text
          key={i}
          x={p.x}
          y={height - 5}
          textAnchor="middle"
          className="fill-text-muted text-[10px]"
        >
          {p.label}
        </text>
      ))}
    </svg>
  );
}

const defaultStats: DashboardStat[] = [
  { label: "Total Users", value: 1284, icon: "users", trend: "+12%", trendDirection: "up" },
  { label: "Active Sessions", value: 342, icon: "activity", trend: "+5%", trendDirection: "up" },
  { label: "Total Records", value: 8921, icon: "database", trend: "+23%", trendDirection: "up" },
  { label: "Pending Actions", value: 17, icon: "clock", trend: "-3%", trendDirection: "down" },
];

const defaultChartData: ChartDataPoint[] = [
  { label: "Mon", value: 120 },
  { label: "Tue", value: 185 },
  { label: "Wed", value: 160 },
  { label: "Thu", value: 210 },
  { label: "Fri", value: 245 },
  { label: "Sat", value: 190 },
  { label: "Sun", value: 230 },
];

const defaultActivity: ActivityItem[] = [
  { id: "1", action: "created", subject: "New user registered", timestamp: "2 minutes ago" },
  { id: "2", action: "updated", subject: "Record #4521 modified", timestamp: "15 minutes ago" },
  { id: "3", action: "deleted", subject: "Draft entry removed", timestamp: "1 hour ago" },
  { id: "4", action: "created", subject: "Report generated", timestamp: "3 hours ago" },
];

function ActionBadge({ action }: { action: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        action === "created" && "bg-success/10 text-success",
        action === "updated" && "bg-primary-500/10 text-primary-500",
        action === "deleted" && "bg-error/10 text-error"
      )}
    >
      {action}
    </span>
  );
}

export default function StatsWithChartDashboard({
  stats = defaultStats,
  chartData = defaultChartData,
  recentActivity = defaultActivity,
  greeting = "Welcome back",
}: StatsWithChartProps) {
  return (
    <div className="w-full space-y-6" data-testid="dashboard-container">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{greeting}</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Here is an overview of your application.
        </p>
      </div>

      {/* Stat cards */}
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
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 text-xs font-medium",
                    stat.trendDirection === "up" && "text-success",
                    stat.trendDirection === "down" && "text-error",
                    stat.trendDirection === "neutral" && "text-text-muted"
                  )}
                >
                  {stat.trend}
                </span>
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

      {/* Chart and Activity Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chart area */}
        <div
          className="rounded-xl border border-border bg-surface p-5 lg:col-span-2"
          data-testid="dashboard-chart-area"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-text-primary">Weekly Activity</h2>
            <span className="text-xs text-text-muted">Last 7 days</span>
          </div>
          <div className="h-52">
            <SVGLineChart data={chartData} />
          </div>
        </div>

        {/* Activity feed sidebar */}
        <div className="rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <div className="mt-0.5">
                  <ActionBadge action={item.action} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-text-primary truncate">{item.subject}</p>
                  <p className="text-xs text-text-muted">{item.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
