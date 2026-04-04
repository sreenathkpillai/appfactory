"use client";

import * as React from "react";
import {
  ChartBar,
  TrendUp,
  TrendDown,
  Lightning,
  Globe,
  Users,
  Eye,
  Timer,
  Pulse,
  ArrowRight,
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
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.6;transform:scale(1.05)}}
@keyframes pulseRing{0%{opacity:.6;transform:scale(1)}100%{opacity:0;transform:scale(2.2)}}
@keyframes slideIn{0%{opacity:0;transform:translateX(-20px)}100%{opacity:1;transform:translateX(0)}}
@keyframes drawIn{0%{stroke-dashoffset:200}100%{stroke-dashoffset:0}}
@keyframes sparkMove{0%{stroke-dashoffset:80}50%{stroke-dashoffset:0}100%{stroke-dashoffset:-80}}
@keyframes dotPulse{0%,100%{opacity:.4;r:3}50%{opacity:1;r:5}}
@keyframes countPulse{0%{opacity:1}50%{opacity:.7}100%{opacity:1}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ACTIVE_USERS = 1247;

const LIVE_METRICS = [
  { label: "Page Views/min", value: 342, trend: 5.2, up: true, icon: Eye },
  { label: "Avg Response", value: 128, suffix: "ms", trend: -12.1, up: true, icon: Timer },
  { label: "Active Sessions", value: 847, trend: 3.8, up: true, icon: Users },
  { label: "Events/sec", value: 89, trend: -1.2, up: false, icon: Lightning },
];

const EVENTS = [
  { type: "pageview", user: "user-8472", detail: "Viewed /pricing", region: "US-East", ms: 3 },
  { type: "click", user: "user-1293", detail: "Clicked 'Start Trial'", region: "EU-West", ms: 8 },
  { type: "signup", user: "user-9104", detail: "New account created", region: "AP-South", ms: 12 },
  { type: "purchase", user: "user-5531", detail: "Pro plan — $49/mo", region: "US-West", ms: 18 },
  { type: "pageview", user: "user-3847", detail: "Viewed /docs/api", region: "EU-Central", ms: 24 },
  { type: "click", user: "user-6219", detail: "Clicked 'Download'", region: "US-East", ms: 31 },
  { type: "error", user: "user-7703", detail: "500 on /api/webhook", region: "AP-East", ms: 38 },
  { type: "pageview", user: "user-2056", detail: "Viewed /blog", region: "EU-West", ms: 45 },
];

const EVENT_COLORS: Record<string, string> = {
  pageview: "bg-secondary-500",
  click: "bg-accent-500",
  signup: "bg-tertiary-500",
  purchase: "bg-accent-400",
  error: "bg-error-500",
};

const MAP_DOTS = [
  { cx: 150, cy: 85, label: "US-East", size: 6 },
  { cx: 115, cy: 90, label: "US-West", size: 5 },
  { cx: 305, cy: 75, label: "EU-West", size: 5 },
  { cx: 325, cy: 72, label: "EU-Central", size: 4 },
  { cx: 420, cy: 110, label: "AP-South", size: 5 },
  { cx: 465, cy: 95, label: "AP-East", size: 4 },
  { cx: 330, cy: 140, label: "AF-North", size: 3 },
  { cx: 195, cy: 145, label: "SA-East", size: 3 },
];

const SPARKLINE_SETS = [
  [20, 35, 28, 42, 38, 50, 45, 55, 48, 60, 52, 58],
  [40, 35, 42, 38, 45, 40, 48, 42, 50, 46, 52, 48],
  [15, 22, 18, 28, 25, 32, 30, 38, 35, 40, 38, 42],
];

/* ------------------------------------------------------------------ */
/*  Live Sparkline                                                     */
/* ------------------------------------------------------------------ */

function LiveSparkline({ data, index }: { data: number[]; index: number }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const h = 32;
  const path = data.map((v, i) => `${i === 0 ? "M" : "L"}${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="w-full h-8">
      <path
        d={path}
        fill="none"
        className="stroke-accent-400"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="80"
        style={{ animation: `sparkMove 3s linear ${index * 0.5}s infinite` }}
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Animated Counter                                                   */
/* ------------------------------------------------------------------ */

function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    const duration = 1800;
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [value]);

  return <span className="tabular-nums">{display.toLocaleString()}</span>;
}

/* ------------------------------------------------------------------ */
/*  World Map Outline (simplified SVG)                                 */
/* ------------------------------------------------------------------ */

function WorldMap() {
  return (
    <svg viewBox="0 0 600 200" className="w-full h-full opacity-20">
      {/* Simplified continent outlines */}
      <path d="M80,60 Q100,40 140,50 Q170,55 180,70 Q175,95 160,110 Q140,130 120,125 Q95,120 85,100 Q75,80 80,60Z" className="fill-primary-600" />
      <path d="M130,115 Q150,110 180,120 Q200,140 190,165 Q170,175 150,170 Q135,160 130,140Z" className="fill-primary-600" />
      <path d="M270,45 Q310,35 350,40 Q380,45 400,55 Q395,70 380,80 Q350,90 320,85 Q290,80 275,65Z" className="fill-primary-600" />
      <path d="M290,80 Q320,85 340,100 Q350,120 345,145 Q330,155 310,150 Q295,135 290,110Z" className="fill-primary-600" />
      <path d="M380,55 Q420,45 460,55 Q490,65 500,80 Q495,100 480,110 Q450,115 420,110 Q395,100 385,80Z" className="fill-primary-600" />
      <path d="M430,105 Q460,100 480,115 Q490,135 475,155 Q455,160 440,150 Q425,135 430,105Z" className="fill-primary-600" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AnalyticsRealtime({ appName = "Real-Time Analytics" }: AnalyticsProps) {
  const [lastUpdated, setLastUpdated] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      data-testid="analytics-page"
      className="min-h-screen bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-6xl mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-primary-50 flex items-center gap-2">
            <ChartBar weight="duotone" className="w-6 h-6 text-accent-400" />
            {appName}
          </h1>
          <p className="mt-1 text-sm text-primary-400">
            Live monitoring across all services and regions.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-primary-500">
          <div className="relative flex items-center justify-center w-2 h-2">
            <div className="w-2 h-2 rounded-full bg-accent-400" style={{ animation: `pulse 2s ease-in-out infinite` }} />
            <div className="absolute w-2 h-2 rounded-full bg-accent-400" style={{ animation: `pulseRing 2s ease-out infinite` }} />
          </div>
          <span>Live</span>
          <span className="text-primary-600">|</span>
          <span>Updated {lastUpdated}s ago</span>
        </div>
      </div>

      {/* Active Users Hero */}
      <div
        className="mx-auto max-w-6xl mb-8 rounded-xl bg-primary-900/60 backdrop-blur-sm border border-primary-800/60 p-8 text-center"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 100ms both` }}
      >
        <p className="text-xs font-medium uppercase tracking-wider text-primary-400 mb-2">Active Users Right Now</p>
        <div className="relative inline-flex items-center justify-center">
          <span
            className="text-6xl font-bold text-accent-400 tabular-nums"
            style={{ animation: `countPulse 3s ease-in-out infinite` }}
          >
            <AnimatedCounter value={ACTIVE_USERS} />
          </span>
        </div>
        <div className="mt-3 flex items-center justify-center gap-1.5">
          <Pulse weight="bold" className="w-4 h-4 text-accent-400" />
          <span className="text-sm text-primary-300">across all regions</span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {LIVE_METRICS.map((metric, i) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="rounded-xl bg-primary-900/50 backdrop-blur-sm border border-primary-800/60 p-5 hover:border-primary-700/60 transition-colors duration-200"
              style={{ animation: `fadeInUp 0.5s ${SPRING} ${200 + i * 80}ms both` }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-primary-500">{metric.label}</span>
                <Icon weight="duotone" className="w-4 h-4 text-primary-500" />
              </div>
              <div className="text-2xl font-bold text-primary-50 tabular-nums">
                {metric.value.toLocaleString()}{metric.suffix ? <span className="text-base text-primary-400 ml-1">{metric.suffix}</span> : null}
              </div>
              <div className="mt-2 flex items-center gap-1">
                {metric.up ? (
                  <TrendUp weight="bold" className="w-3.5 h-3.5 text-accent-400" />
                ) : (
                  <TrendDown weight="bold" className="w-3.5 h-3.5 text-error-400" />
                )}
                <span className={`text-xs font-medium ${metric.up ? "text-accent-400" : "text-error-400"}`}>
                  {Math.abs(metric.trend)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-column: Event Stream + Map */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
        {/* Live Event Stream */}
        <div
          className="lg:col-span-2 rounded-xl bg-primary-900/50 backdrop-blur-sm border border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 550ms both` }}
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold text-primary-100 flex items-center gap-2">
              <Lightning weight="duotone" className="w-4 h-4 text-accent-400" />
              Live Events
            </h2>
            <span className="text-xs text-primary-500">{EVENTS.length} recent</span>
          </div>
          <div className="space-y-2 max-h-80 overflow-hidden">
            {EVENTS.map((event, i) => (
              <div
                key={i}
                className="flex items-center gap-3 py-2 px-3 rounded-lg bg-primary-800/40 hover:bg-primary-800/60 transition-colors duration-150"
                style={{ animation: `slideIn 0.4s ${SPRING} ${600 + i * 80}ms both` }}
              >
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${EVENT_COLORS[event.type] ?? "bg-primary-500"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-primary-200 truncate">{event.detail}</p>
                  <p className="text-[10px] text-primary-500">{event.user} &middot; {event.region}</p>
                </div>
                <span className="text-[10px] text-primary-600 tabular-nums flex-shrink-0">{event.ms}s ago</span>
              </div>
            ))}
          </div>
        </div>

        {/* Geographic Map */}
        <div
          className="lg:col-span-3 rounded-xl bg-primary-900/50 backdrop-blur-sm border border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 650ms both` }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-primary-100 flex items-center gap-2">
              <Globe weight="duotone" className="w-4 h-4 text-accent-400" />
              Geographic Distribution
            </h2>
          </div>
          <div className="relative">
            <WorldMap />
            <svg viewBox="0 0 600 200" className="absolute inset-0 w-full h-full">
              {MAP_DOTS.map((dot, i) => (
                <React.Fragment key={dot.label}>
                  <circle
                    cx={dot.cx}
                    cy={dot.cy}
                    r={dot.size}
                    className="fill-accent-400/60"
                    style={{ animation: `dotPulse 2.5s ease-in-out ${i * 0.3}s infinite` }}
                  />
                  <circle cx={dot.cx} cy={dot.cy} r={dot.size * 0.5} className="fill-accent-400" />
                </React.Fragment>
              ))}
            </svg>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {MAP_DOTS.slice(0, 4).map((dot) => (
              <div key={dot.label} className="flex items-center gap-1.5 text-xs text-primary-400">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-400" />
                {dot.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Sparklines */}
      <div
        className="mx-auto max-w-6xl rounded-xl bg-primary-900/50 backdrop-blur-sm border border-primary-800/60 p-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 800ms both` }}
      >
        <h2 className="text-sm font-semibold text-primary-100 mb-5">Live Trends</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {["Requests/sec", "Latency (ms)", "Throughput (MB/s)"].map((label, i) => (
            <div key={label}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-primary-400">{label}</span>
                <div className="flex items-center gap-1">
                  <ArrowRight weight="bold" className="w-3 h-3 text-accent-400" />
                  <span className="text-xs font-medium text-primary-200 tabular-nums">
                    {SPARKLINE_SETS[i]?.[SPARKLINE_SETS[i]!.length - 1]}
                  </span>
                </div>
              </div>
              <div className="rounded-lg bg-primary-800/40 p-2">
                <LiveSparkline data={SPARKLINE_SETS[i]!} index={i} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
