"use client";

import * as React from "react";
import {
  ChartLineUp,
  Users,
  Browser,
  Globe,
  Funnel,
  ArrowUp,
  ArrowDown,
  Lightning,
  ShoppingCart,
  Eye,
  CursorClick,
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
@keyframes slideUnderline{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes drawLine{0%{stroke-dashoffset:400}100%{stroke-dashoffset:0}}
@keyframes barGrow{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes sparkDraw{0%{stroke-dashoffset:100}100%{stroke-dashoffset:0}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

type TabKey = "revenue" | "users" | "sessions";

const TABS: { key: TabKey; label: string; icon: typeof ChartLineUp }[] = [
  { key: "revenue", label: "Revenue", icon: ChartLineUp },
  { key: "users", label: "Users", icon: Users },
  { key: "sessions", label: "Sessions", icon: Browser },
];

const CHART_PATHS: Record<TabKey, string> = {
  revenue: "M0,100 C30,95 50,80 80,70 C110,60 130,75 160,55 C190,35 210,50 240,40 C270,25 290,35 320,20 C350,10 370,18 400,8",
  users: "M0,90 C30,85 50,70 80,75 C110,80 130,55 160,50 C190,45 210,60 240,35 C270,30 290,25 320,30 C350,15 370,20 400,12",
  sessions: "M0,110 C30,100 50,85 80,90 C110,95 130,65 160,60 C190,70 210,45 240,50 C270,35 290,40 320,25 C350,20 370,15 400,18",
};

const REFERRERS = [
  { source: "google.com", visits: 4821, pct: 34.2 },
  { source: "twitter.com", visits: 2147, pct: 15.2 },
  { source: "producthunt.com", visits: 1893, pct: 13.4 },
  { source: "github.com", visits: 1264, pct: 9.0 },
  { source: "linkedin.com", visits: 987, pct: 7.0 },
];

const FUNNEL = [
  { stage: "Visitors", count: 14082, pct: 100 },
  { stage: "Sign-ups", count: 3847, pct: 27.3 },
  { stage: "Activated", count: 1629, pct: 11.6 },
  { stage: "Paid", count: 483, pct: 3.4 },
];

const SPARKLINES: { label: string; value: string; trend: number; up: boolean; path: string; icon: typeof Eye }[] = [
  { label: "Page Views", value: "28.4K", trend: 14.2, up: true, path: "M0,20 L10,15 L20,18 L30,12 L40,14 L50,8 L60,10 L70,5 L80,7 L90,3", icon: Eye },
  { label: "Click Rate", value: "4.7%", trend: 2.1, up: true, path: "M0,18 L10,20 L20,15 L30,17 L40,10 L50,12 L60,8 L70,11 L80,6 L90,4", icon: CursorClick },
  { label: "Conversions", value: "1,247", trend: -1.8, up: false, path: "M0,8 L10,10 L20,7 L30,12 L40,15 L50,11 L60,14 L70,16 L80,13 L90,18", icon: ShoppingCart },
  { label: "Avg. Session", value: "4m 32s", trend: 6.3, up: true, path: "M0,22 L10,18 L20,20 L30,14 L40,16 L50,10 L60,12 L70,7 L80,9 L90,5", icon: Lightning },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DashboardAnalytics({ appName = "Analytics" }: DashboardProps) {
  const [activeTab, setActiveTab] = React.useState<TabKey>("revenue");

  return (
    <div
      data-testid="dashboard"
      className="min-h-screen bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-7xl mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-primary-50 font-[Geist,Outfit,system-ui]">
          {appName}
        </h1>
        <p className="mt-1 text-sm text-primary-400">
          Performance metrics for the last 30 days.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Large Chart Card — 2 cols */}
        <div
          className="lg:col-span-2 rounded-xl bg-primary-900/60 backdrop-blur-sm border border-primary-800/60 p-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 100ms both` }}
        >
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-6">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-200 [transition-timing-function:${SPRING}] ${
                    active
                      ? "text-accent-400 bg-accent-500/10"
                      : "text-primary-400 hover:text-primary-200 hover:bg-primary-800/40"
                  }`}
                >
                  <Icon weight={active ? "fill" : "regular"} className="w-3.5 h-3.5" />
                  {tab.label}
                  {active && (
                    <span
                      className="absolute bottom-0 left-3 right-3 h-0.5 bg-accent-400 rounded-full origin-left"
                      style={{ animation: `slideUnderline 0.3s ${SPRING} both` }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Chart */}
          <svg viewBox="0 0 400 120" className="w-full h-48" preserveAspectRatio="none">
            <defs>
              <linearGradient id="analyticGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" className="[stop-color:var(--color-accent-500)]" stopOpacity="0.2" />
                <stop offset="100%" className="[stop-color:var(--color-accent-500)]" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`${CHART_PATHS[activeTab]} L400,120 L0,120 Z`}
              fill="url(#analyticGrad)"
            />
            <path
              key={activeTab}
              d={CHART_PATHS[activeTab]}
              fill="none"
              className="stroke-accent-400"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="400"
              style={{ animation: `drawLine 1.2s ${SPRING} both` }}
            />
          </svg>
        </div>

        {/* Side Column */}
        <div className="flex flex-col gap-4">
          {/* Top Referrers */}
          <div
            className="rounded-xl bg-primary-900/60 backdrop-blur-sm border border-primary-800/60 p-5 flex-1"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 200ms both` }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Globe weight="duotone" className="w-4 h-4 text-accent-400" />
              <h2 className="text-sm font-semibold text-primary-100">Top Referrers</h2>
            </div>
            <div className="space-y-3">
              {REFERRERS.map((r, i) => (
                <div
                  key={r.source}
                  className="flex items-center justify-between"
                  style={{ animation: `fadeInUp 0.4s ${SPRING} ${300 + i * 60}ms both` }}
                >
                  <span className="text-xs text-primary-300 truncate max-w-[120px]">{r.source}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs tabular-nums text-primary-400">{r.visits.toLocaleString()}</span>
                    <span className="text-[10px] tabular-nums text-primary-500 w-10 text-right">{r.pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Conversion Funnel */}
          <div
            className="rounded-xl bg-primary-900/60 backdrop-blur-sm border border-primary-800/60 p-5 flex-1"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 350ms both` }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Funnel weight="duotone" className="w-4 h-4 text-secondary-400" />
              <h2 className="text-sm font-semibold text-primary-100">Conversion Funnel</h2>
            </div>
            <div className="space-y-3">
              {FUNNEL.map((step, i) => (
                <div key={step.stage} style={{ animation: `fadeInUp 0.4s ${SPRING} ${450 + i * 80}ms both` }}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-primary-300">{step.stage}</span>
                    <span className="text-xs tabular-nums text-primary-400">{step.count.toLocaleString()}</span>
                  </div>
                  <div className="h-2 rounded-full bg-primary-800/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-secondary-500 to-secondary-400 origin-left"
                      style={{
                        width: `${step.pct}%`,
                        animation: `barGrow 0.8s ${SPRING} ${500 + i * 100}ms both`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: KPI Sparklines */}
      <div className="mx-auto max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SPARKLINES.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`rounded-xl bg-primary-900/60 backdrop-blur-sm border border-primary-800/60 p-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 [transition-timing-function:${SPRING}]`}
              style={{ animation: `fadeInUp 0.5s ${SPRING} ${500 + i * 80}ms both` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Icon weight="duotone" className="w-4 h-4 text-primary-400" />
                  <span className="text-xs font-medium text-primary-400">{kpi.label}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  {kpi.up ? (
                    <ArrowUp weight="bold" className="w-3 h-3 text-accent-400" />
                  ) : (
                    <ArrowDown weight="bold" className="w-3 h-3 text-error-400" />
                  )}
                  <span className={`text-[10px] font-medium ${kpi.up ? "text-accent-400" : "text-error-400"}`}>
                    {Math.abs(kpi.trend)}%
                  </span>
                </div>
              </div>
              <p className="text-xl font-bold text-primary-50 tabular-nums mb-3">{kpi.value}</p>
              <svg viewBox="0 0 90 24" className="w-full h-6" preserveAspectRatio="none">
                <path
                  d={kpi.path}
                  fill="none"
                  className={kpi.up ? "stroke-accent-400" : "stroke-error-400"}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="100"
                  style={{ animation: `sparkDraw 1s ${SPRING} ${700 + i * 100}ms both` }}
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}
