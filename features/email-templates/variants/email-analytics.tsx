"use client";

import * as React from "react";
import {
  ChartBar,
  EnvelopeSimple,
  PaperPlaneRight,
  Eye,
  CursorClick,
  Warning,
  UserMinus,
  Export,
  Desktop,
  DeviceMobile,
  DeviceTablet,
  Globe,
  Link as LinkIcon,
  TrendUp,
  CalendarBlank,
  Users,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface EmailAnalyticsProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes countUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes barGrow{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}
@keyframes widthGrow{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes donutDraw{0%{stroke-dashoffset:251}100%{stroke-dashoffset:var(--dash-target)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const CAMPAIGN = {
  name: "Spring Product Launch",
  sentDate: "Mar 28, 2026",
  recipients: 24580,
};

const KPIS = [
  {
    label: "Delivered",
    value: 97.2,
    suffix: "%",
    icon: PaperPlaneRight,
    color: "text-accent-600 dark:text-accent-400",
    bg: "bg-accent-100 dark:bg-accent-900/40",
    raw: 23892,
  },
  {
    label: "Opened",
    value: 42.8,
    suffix: "%",
    icon: Eye,
    color: "text-secondary-600 dark:text-secondary-400",
    bg: "bg-secondary-100 dark:bg-secondary-900/40",
    raw: 10225,
  },
  {
    label: "Clicked",
    value: 12.4,
    suffix: "%",
    icon: CursorClick,
    color: "text-tertiary-600 dark:text-tertiary-400",
    bg: "bg-tertiary-100 dark:bg-tertiary-900/40",
    raw: 2964,
  },
  {
    label: "Bounced",
    value: 2.8,
    suffix: "%",
    icon: Warning,
    color: "text-primary-600 dark:text-primary-400",
    bg: "bg-primary-100 dark:bg-primary-800/40",
    raw: 688,
  },
  {
    label: "Unsubscribed",
    value: 0.3,
    suffix: "%",
    icon: UserMinus,
    color: "text-primary-500 dark:text-primary-400",
    bg: "bg-primary-100 dark:bg-primary-800/40",
    raw: 74,
  },
];

const BAR_DATA = [
  { label: "Day 1", opens: 28, clicks: 8 },
  { label: "Day 2", opens: 42, clicks: 12 },
  { label: "Day 3", opens: 38, clicks: 14 },
  { label: "Day 4", opens: 22, clicks: 9 },
  { label: "Day 5", opens: 15, clicks: 6 },
  { label: "Day 6", opens: 10, clicks: 4 },
  { label: "Day 7", opens: 6, clicks: 2 },
];

const CLICK_MAP_ZONES = [
  { label: "Header Logo", y: 0, h: 12, opacity: 0.2 },
  { label: "Hero Image", y: 14, h: 22, opacity: 0.6 },
  { label: "Primary CTA", y: 38, h: 10, opacity: 0.95 },
  { label: "Feature Section", y: 50, h: 18, opacity: 0.35 },
  { label: "Secondary CTA", y: 70, h: 8, opacity: 0.5 },
  { label: "Footer Links", y: 82, h: 16, opacity: 0.15 },
];

const TOP_LINKS = [
  { url: "https://app.example.com/spring-launch", clicks: 1284, unique: 1102, ctr: 4.6 },
  { url: "https://app.example.com/pricing", clicks: 847, unique: 723, ctr: 3.0 },
  { url: "https://app.example.com/features/new", clicks: 512, unique: 489, ctr: 2.0 },
  { url: "https://blog.example.com/launch-post", clicks: 198, unique: 184, ctr: 0.8 },
  { url: "https://app.example.com/demo", clicks: 123, unique: 118, ctr: 0.5 },
];

const DEVICE_SEGMENTS = [
  { label: "Desktop", pct: 52, icon: Desktop, color: "var(--color-accent-500)" },
  { label: "Mobile", pct: 38, icon: DeviceMobile, color: "var(--color-secondary-500)" },
  { label: "Tablet", pct: 10, icon: DeviceTablet, color: "var(--color-tertiary-500)" },
];

const GEO_DATA = [
  { location: "United States", pct: 42 },
  { location: "United Kingdom", pct: 18 },
  { location: "Germany", pct: 14 },
  { location: "Canada", pct: 12 },
  { location: "Australia", pct: 8 },
];

/* ------------------------------------------------------------------ */
/*  Animated Counter                                                   */
/* ------------------------------------------------------------------ */

function AnimatedCounter({
  value,
  suffix,
  decimals = 1,
}: {
  value: number;
  suffix: string;
  decimals?: number;
}) {
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    const duration = 1400;
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(eased * value);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [value]);

  return (
    <span className="tabular-nums">
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function EmailAnalytics({ appName = "Campaign Analytics" }: EmailAnalyticsProps) {
  const maxBar = Math.max(...BAR_DATA.map((d) => d.opens));

  return (
    <div
      data-testid="email-analytics-page"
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
            {CAMPAIGN.name}
          </p>
        </div>
        <button
          aria-label="Export analytics report"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-500 hover:bg-accent-600 active:scale-[0.98] text-white text-sm font-medium transition-all duration-200 self-start"
        >
          <Export weight="bold" className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Campaign meta */}
      <div
        className="mx-auto max-w-6xl mb-6 flex flex-wrap items-center gap-4 text-sm text-primary-500 dark:text-primary-400"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
      >
        <span className="inline-flex items-center gap-1.5">
          <CalendarBlank weight="duotone" className="w-4 h-4" />
          Sent {CAMPAIGN.sentDate}
        </span>
        <span className="w-px h-4 bg-primary-200 dark:bg-primary-700" />
        <span className="inline-flex items-center gap-1.5">
          <Users weight="duotone" className="w-4 h-4" />
          {CAMPAIGN.recipients.toLocaleString()} recipients
        </span>
      </div>

      {/* KPI Row */}
      <div className="mx-auto max-w-6xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {KPIS.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="relative rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
              style={{ animation: `fadeInUp 0.5s ${SPRING} ${120 + i * 70}ms both` }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400">
                  {kpi.label}
                </span>
                <div
                  className={cn(
                    "w-7 h-7 rounded-lg flex items-center justify-center",
                    kpi.bg
                  )}
                >
                  <Icon weight="duotone" className={cn("w-3.5 h-3.5", kpi.color)} />
                </div>
              </div>
              <div
                className="text-xl font-bold text-primary-900 dark:text-primary-50"
                style={{ animation: `countUp 0.8s ${SPRING} ${300 + i * 70}ms both` }}
              >
                <AnimatedCounter value={kpi.value} suffix={kpi.suffix} />
              </div>
              <div className="mt-1 text-[11px] text-primary-400 dark:text-primary-500 tabular-nums">
                {kpi.raw.toLocaleString()} total
              </div>
            </div>
          );
        })}
      </div>

      {/* Bar Chart — opens/clicks over time */}
      <div
        className="mx-auto max-w-6xl rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6 mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 500ms both` }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 flex items-center gap-2">
            <TrendUp weight="duotone" className="w-4 h-4 text-accent-500" />
            Engagement Over Time
          </h2>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-accent-500" />
              <span className="text-primary-500 dark:text-primary-400">Opens %</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-tertiary-500" />
              <span className="text-primary-500 dark:text-primary-400">Clicks %</span>
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 700 200"
          className="w-full h-48"
          role="img"
          aria-label="Bar chart showing open and click rates over 7 days"
        >
          {/* Grid lines */}
          {[0, 50, 100, 150, 200].map((y) => (
            <line
              key={y}
              x1="40"
              y1={y}
              x2="700"
              y2={y}
              className="stroke-primary-200/40 dark:stroke-primary-700/30"
              strokeWidth="0.5"
            />
          ))}
          {/* Y-axis labels */}
          {[0, 25, 50].map((val, i) => (
            <text
              key={val}
              x="30"
              y={200 - (val / 50) * 200 + 4}
              textAnchor="end"
              className="fill-primary-400 dark:fill-primary-500"
              style={{ fontSize: "10px" }}
            >
              {val}%
            </text>
          ))}
          {/* Bars */}
          {BAR_DATA.map((d, i) => {
            const barW = 36;
            const gap = (660 - barW * 7) / 6;
            const x = 50 + i * (barW + gap);
            const openH = (d.opens / maxBar) * 160;
            const clickH = (d.clicks / maxBar) * 160;

            return (
              <g key={d.label}>
                {/* Open bar */}
                <rect
                  x={x}
                  y={190 - openH}
                  width={barW / 2 - 2}
                  height={openH}
                  rx="3"
                  className="fill-accent-500/80 dark:fill-accent-400/70"
                  style={{
                    transformOrigin: `${x + barW / 4}px 190px`,
                    animation: `barGrow 0.6s ${SPRING} ${600 + i * 80}ms both`,
                  }}
                />
                {/* Click bar */}
                <rect
                  x={x + barW / 2 + 2}
                  y={190 - clickH}
                  width={barW / 2 - 2}
                  height={clickH}
                  rx="3"
                  className="fill-tertiary-500/70 dark:fill-tertiary-400/60"
                  style={{
                    transformOrigin: `${x + (3 * barW) / 4}px 190px`,
                    animation: `barGrow 0.6s ${SPRING} ${650 + i * 80}ms both`,
                  }}
                />
                {/* X label */}
                <text
                  x={x + barW / 2}
                  y={200}
                  textAnchor="middle"
                  className="fill-primary-400 dark:fill-primary-500"
                  style={{ fontSize: "10px" }}
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Two-column: Click Map + Top Links */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Click Map */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 700ms both` }}
        >
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-4 flex items-center gap-2">
            <CursorClick weight="duotone" className="w-4 h-4 text-accent-500" />
            Click Heatmap
          </h2>
          <div
            className="relative w-full max-w-xs mx-auto rounded-lg border border-primary-200/60 dark:border-primary-800/60 overflow-hidden"
            style={{ height: 280 }}
            role="img"
            aria-label="Email click heatmap showing click density across template sections"
          >
            {/* Base email silhouette */}
            <div className="absolute inset-0 bg-primary-50 dark:bg-primary-800/30" />
            {/* Heatmap zones */}
            {CLICK_MAP_ZONES.map((zone, i) => (
              <div
                key={zone.label}
                className="absolute left-0 right-0 flex items-center justify-center transition-all duration-300"
                style={{
                  top: `${zone.y}%`,
                  height: `${zone.h}%`,
                  backgroundColor: `color-mix(in srgb, var(--color-tertiary-500) ${Math.round(zone.opacity * 100)}%, transparent)`,
                  animation: `fadeInUp 0.4s ${SPRING} ${800 + i * 60}ms both`,
                }}
              >
                <span className="text-[10px] font-medium text-primary-900 dark:text-primary-50 bg-white/60 dark:bg-primary-900/60 px-2 py-0.5 rounded backdrop-blur-sm">
                  {zone.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Links */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 750ms both` }}
        >
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-4 flex items-center gap-2">
            <LinkIcon weight="duotone" className="w-4 h-4 text-accent-500" />
            Top Links
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left" role="table">
              <thead>
                <tr className="border-b border-primary-200/60 dark:border-primary-800/60">
                  <th className="pb-2 text-[11px] font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400">
                    URL
                  </th>
                  <th className="pb-2 text-[11px] font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400 text-right">
                    Clicks
                  </th>
                  <th className="pb-2 text-[11px] font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400 text-right">
                    Unique
                  </th>
                  <th className="pb-2 text-[11px] font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400 text-right">
                    CTR
                  </th>
                </tr>
              </thead>
              <tbody>
                {TOP_LINKS.map((link, i) => (
                  <tr
                    key={link.url}
                    className="border-b border-primary-100/60 dark:border-primary-800/40 last:border-0 hover:bg-primary-50/50 dark:hover:bg-primary-800/20 transition-colors duration-150"
                    style={{
                      animation: `fadeInUp 0.4s ${SPRING} ${850 + i * 60}ms both`,
                    }}
                  >
                    <td className="py-2.5 text-xs text-primary-700 dark:text-primary-300 truncate max-w-[180px]">
                      {link.url.replace("https://", "")}
                    </td>
                    <td className="py-2.5 text-xs font-medium text-primary-900 dark:text-primary-100 text-right tabular-nums">
                      {link.clicks.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-xs text-primary-600 dark:text-primary-400 text-right tabular-nums">
                      {link.unique.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-xs font-medium text-accent-600 dark:text-accent-400 text-right tabular-nums">
                      {link.ctr}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Two-column: Device Breakdown + Geographic */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Breakdown — Donut */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 900ms both` }}
        >
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-6 flex items-center gap-2">
            <Desktop weight="duotone" className="w-4 h-4 text-accent-500" />
            Device Breakdown
          </h2>
          <div className="flex items-center gap-8">
            <svg
              width="120"
              height="120"
              viewBox="0 0 100 100"
              className="flex-shrink-0"
              role="img"
              aria-label="Device breakdown donut chart"
            >
              {DEVICE_SEGMENTS.reduce<{
                elements: React.ReactNode[];
                offset: number;
              }>(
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
                      strokeWidth="14"
                      strokeDasharray={`${dash} ${gap}`}
                      strokeDashoffset={-acc.offset}
                      strokeLinecap="round"
                      transform="rotate(-90 50 50)"
                      style={{
                        ["--dash-target" as string]: `${circumference - dash}`,
                        animation: `donutDraw 1s ${SPRING} ${1000 + i * 120}ms both`,
                      }}
                    />
                  );
                  acc.offset += dash;
                  return acc;
                },
                { elements: [], offset: 0 }
              ).elements}
            </svg>
            <div className="space-y-3 flex-1">
              {DEVICE_SEGMENTS.map((seg) => {
                const Icon = seg.icon;
                return (
                  <div key={seg.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <Icon
                        weight="duotone"
                        className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400"
                      />
                      <span className="text-sm text-primary-700 dark:text-primary-300">
                        {seg.label}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-primary-900 dark:text-primary-100 tabular-nums">
                      {seg.pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Geographic top 5 */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 950ms both` }}
        >
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-5 flex items-center gap-2">
            <Globe weight="duotone" className="w-4 h-4 text-accent-500" />
            Top Locations
          </h2>
          <div className="space-y-3.5">
            {GEO_DATA.map((geo, i) => {
              const maxPct = GEO_DATA[0].pct;
              return (
                <div
                  key={geo.location}
                  className="flex items-center gap-3"
                  style={{
                    animation: `fadeInUp 0.4s ${SPRING} ${1050 + i * 60}ms both`,
                  }}
                >
                  <span className="text-xs font-medium text-primary-400 dark:text-primary-500 w-4 text-right tabular-nums">
                    {i + 1}
                  </span>
                  <span className="text-sm text-primary-800 dark:text-primary-200 w-28 truncate">
                    {geo.location}
                  </span>
                  <div className="flex-1 h-4 rounded-full bg-primary-100/80 dark:bg-primary-800/40 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-500 to-secondary-500 dark:from-accent-400 dark:to-secondary-400"
                      style={{
                        width: `${(geo.pct / maxPct) * 100}%`,
                        transformOrigin: "left",
                        animation: `widthGrow 0.7s ${SPRING} ${1100 + i * 80}ms both`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium text-primary-900 dark:text-primary-100 tabular-nums w-8 text-right">
                    {geo.pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
