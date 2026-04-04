"use client";

import * as React from "react";
import {
  ChartBar,
  ChartLineUp,
  ChartBarHorizontal,
  Export,
  Funnel,
  CalendarBlank,
  SortAscending,
  SortDescending,
  FileCsv,
  FilePdf,
  ClockCounterClockwise,
  CaretDown,
  Play,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AnalyticsProps {
  appName?: string;
}

type ChartType = "line" | "bar" | "area";
type SortDir = "asc" | "desc";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes drawIn{0%{stroke-dashoffset:800}100%{stroke-dashoffset:0}}
@keyframes gradientFade{0%{opacity:0}100%{opacity:1}}
@keyframes barGrow{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:200px}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const METRICS_OPTIONS = ["Revenue", "Page Views", "Users", "Conversions", "Bounce Rate", "Avg Session"];

const DATA_POINTS = [
  { label: "Jan", revenue: 42000, views: 18400, users: 2100, conversions: 840 },
  { label: "Feb", revenue: 38500, views: 16200, users: 1950, conversions: 720 },
  { label: "Mar", revenue: 45200, views: 21300, users: 2400, conversions: 910 },
  { label: "Apr", revenue: 51800, views: 24100, users: 2800, conversions: 1050 },
  { label: "May", revenue: 48300, views: 22800, users: 2650, conversions: 980 },
  { label: "Jun", revenue: 55100, views: 26500, users: 3100, conversions: 1180 },
  { label: "Jul", revenue: 52400, views: 25200, users: 2950, conversions: 1120 },
  { label: "Aug", revenue: 59800, views: 28900, users: 3400, conversions: 1290 },
];

const TABLE_DATA = [
  { page: "/landing", views: 28400, uniques: 12800, bounce: 32.4, avgTime: "2:45", conversions: 1840 },
  { page: "/pricing", views: 18900, uniques: 8930, bounce: 28.1, avgTime: "3:12", conversions: 1520 },
  { page: "/features", views: 14200, uniques: 6720, bounce: 41.2, avgTime: "1:58", conversions: 890 },
  { page: "/blog", views: 11800, uniques: 5410, bounce: 55.8, avgTime: "4:22", conversions: 340 },
  { page: "/docs", views: 9600, uniques: 4890, bounce: 22.6, avgTime: "5:45", conversions: 210 },
];

const SCHEDULED_REPORTS = [
  { name: "Weekly Revenue Summary", schedule: "Every Monday, 9:00 AM", metrics: ["Revenue", "Conversions"], lastRun: "Mar 31, 2026" },
  { name: "Monthly Traffic Report", schedule: "1st of month, 8:00 AM", metrics: ["Page Views", "Users", "Bounce Rate"], lastRun: "Apr 1, 2026" },
  { name: "Daily Conversion Tracker", schedule: "Daily, 6:00 PM", metrics: ["Conversions", "Revenue"], lastRun: "Apr 3, 2026" },
];

const TABLE_COLUMNS = ["Page", "Views", "Uniques", "Bounce %", "Avg Time", "Conversions"] as const;

/* ------------------------------------------------------------------ */
/*  Chart utilities                                                    */
/* ------------------------------------------------------------------ */

function getMetricValues(metric: string): number[] {
  const map: Record<string, keyof typeof DATA_POINTS[0]> = {
    revenue: "revenue", pageviews: "views", users: "users", conversions: "conversions",
    bouncerate: "revenue", avgsession: "views",
  };
  const field = map[metric.toLowerCase().replace(" ", "")] ?? "revenue";
  return DATA_POINTS.map((d) => d[field] as number);
}

function toSvgPath(data: number[], w: number, h: number, min: number, range: number) {
  return data.map((v, i) => `${i === 0 ? "M" : "L"}${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 20) - 10}`).join(" ");
}

function ChartSvg({ dataA, dataB, type }: { dataA: number[]; dataB: number[]; type: ChartType }) {
  const all = [...dataA, ...dataB];
  const max = Math.max(...all);
  const min = Math.min(...all);
  const range = max - min || 1;
  const w = 600, h = 160;

  if (type === "bar") {
    const barW = 28, gap = 6, groupW = barW * 2 + gap;
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44" preserveAspectRatio="none">
        {dataA.map((v, i) => {
          const x = (i / dataA.length) * w + (w / dataA.length - groupW) / 2;
          const hA = (v / max) * (h - 10), hB = (dataB[i]! / max) * (h - 10);
          return (
            <g key={i}>
              <rect x={x} y={h - hA} width={barW} height={hA} rx="3" className="fill-accent-500/80 dark:fill-accent-400/80" style={{ transformOrigin: `${x}px ${h}px`, animation: `barGrow 0.6s ${SPRING} ${300 + i * 80}ms both` }} />
              <rect x={x + barW + gap} y={h - hB} width={barW} height={hB} rx="3" className="fill-secondary-500/80 dark:fill-secondary-400/80" style={{ transformOrigin: `${x + barW + gap}px ${h}px`, animation: `barGrow 0.6s ${SPRING} ${400 + i * 80}ms both` }} />
            </g>
          );
        })}
      </svg>
    );
  }

  const pathA = toSvgPath(dataA, w, h, min, range);
  const pathB = toSvgPath(dataB, w, h, min, range);
  const showArea = type === "area";

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44" preserveAspectRatio="none">
      {showArea && (
        <defs>
          <linearGradient id="areaA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="[stop-color:var(--color-accent-500)]" stopOpacity="0.3" />
            <stop offset="100%" className="[stop-color:var(--color-accent-500)]" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="areaB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="[stop-color:var(--color-secondary-500)]" stopOpacity="0.3" />
            <stop offset="100%" className="[stop-color:var(--color-secondary-500)]" stopOpacity="0.02" />
          </linearGradient>
        </defs>
      )}
      {[0, 40, 80, 120, 160].map((y) => (
        <line key={y} x1="0" y1={y} x2={w} y2={y} className="stroke-primary-200/30 dark:stroke-primary-700/30" strokeWidth="0.5" />
      ))}
      {showArea && <>
        <path d={`${pathA} L${w},${h} L0,${h} Z`} fill="url(#areaA)" style={{ animation: `gradientFade 0.8s ${SPRING} 500ms both` }} />
        <path d={`${pathB} L${w},${h} L0,${h} Z`} fill="url(#areaB)" style={{ animation: `gradientFade 0.8s ${SPRING} 700ms both` }} />
      </>}
      <path d={pathA} fill="none" className="stroke-accent-500 dark:stroke-accent-400" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="800" style={{ animation: `drawIn 1.5s ${SPRING} 400ms both` }} />
      <path d={pathB} fill="none" className="stroke-secondary-500 dark:stroke-secondary-400" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="800" style={{ animation: `drawIn 1.5s ${SPRING} 600ms both` }} />
      {!showArea && dataA.map((v, i) => (
        <circle key={`a${i}`} cx={(i / (dataA.length - 1)) * w} cy={h - ((v - min) / range) * (h - 20) - 10} r="3" className="fill-accent-500 dark:fill-accent-400" style={{ animation: `gradientFade 0.3s ${SPRING} ${500 + i * 60}ms both` }} />
      ))}
      {!showArea && dataB.map((v, i) => (
        <circle key={`b${i}`} cx={(i / (dataB.length - 1)) * w} cy={h - ((v - min) / range) * (h - 20) - 10} r="3" className="fill-secondary-500 dark:fill-secondary-400" style={{ animation: `gradientFade 0.3s ${SPRING} ${700 + i * 60}ms both` }} />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AnalyticsReports({ appName = "Report Builder" }: AnalyticsProps) {
  const [metricA, setMetricA] = React.useState("Revenue");
  const [metricB, setMetricB] = React.useState("Conversions");
  const [chartType, setChartType] = React.useState<ChartType>("line");
  const [sortCol, setSortCol] = React.useState(1);
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");

  const dataA = getMetricValues(metricA);
  const dataB = getMetricValues(metricB);

  const sortedTable = React.useMemo(() => {
    const rows = [...TABLE_DATA];
    const keys: (keyof typeof TABLE_DATA[0])[] = ["page", "views", "uniques", "bounce", "avgTime", "conversions"];
    const key = keys[sortCol] ?? "views";
    rows.sort((a, b) => {
      const aVal = a[key];
      const bVal = b[key];
      if (typeof aVal === "number" && typeof bVal === "number") return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      return sortDir === "asc" ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal));
    });
    return rows;
  }, [sortCol, sortDir]);

  const handleSort = (col: number) => {
    if (sortCol === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortCol(col); setSortDir("desc"); }
  };

  /* chart type is passed directly to ChartSvg */

  const chartIcons: { type: ChartType; icon: typeof ChartLineUp; label: string }[] = [
    { type: "line", icon: ChartLineUp, label: "Line" },
    { type: "bar", icon: ChartBarHorizontal, label: "Bar" },
    { type: "area", icon: ChartBar, label: "Area" },
  ];

  return (
    <div
      data-testid="analytics-page"
      className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50/20 to-primary-100 dark:from-primary-950 dark:via-secondary-950/10 dark:to-primary-950 px-4 py-8 sm:px-6 lg:px-8"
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
            Compare metrics, build reports, and export your data.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent-100 dark:bg-accent-900/40 text-accent-700 dark:text-accent-300 text-xs font-medium hover:bg-accent-200 dark:hover:bg-accent-900/60 transition-colors">
            <FileCsv weight="duotone" className="w-4 h-4" />
            CSV
          </button>
          <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary-100 dark:bg-secondary-900/40 text-secondary-700 dark:text-secondary-300 text-xs font-medium hover:bg-secondary-200 dark:hover:bg-secondary-900/60 transition-colors">
            <FilePdf weight="duotone" className="w-4 h-4" />
            PDF
          </button>
          <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-white text-xs font-medium transition-colors">
            <Export weight="bold" className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Metric Comparison Selectors + Chart Type Toggle */}
      <div
        className="mx-auto max-w-6xl mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 100ms both` }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Funnel weight="duotone" className="w-4 h-4 text-primary-400 dark:text-primary-500" />
            <span className="text-xs text-primary-500 dark:text-primary-400">Compare:</span>
          </div>
          <div className="relative">
            <select
              value={metricA}
              onChange={(e) => setMetricA(e.target.value)}
              className="appearance-none pl-3 pr-7 py-1.5 rounded-lg bg-white dark:bg-primary-900 border border-primary-200/60 dark:border-primary-800/60 text-sm text-primary-800 dark:text-primary-200 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
            >
              {METRICS_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <CaretDown weight="bold" className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-primary-400 pointer-events-none" />
          </div>
          <span className="text-xs text-primary-400">vs</span>
          <div className="relative">
            <select
              value={metricB}
              onChange={(e) => setMetricB(e.target.value)}
              className="appearance-none pl-3 pr-7 py-1.5 rounded-lg bg-white dark:bg-primary-900 border border-primary-200/60 dark:border-primary-800/60 text-sm text-primary-800 dark:text-primary-200 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
            >
              {METRICS_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <CaretDown weight="bold" className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-primary-400 pointer-events-none" />
          </div>
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-primary-100/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60">
          {chartIcons.map(({ type, icon: Icon, label }) => (
            <button
              key={type}
              onClick={() => setChartType(type)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                chartType === type
                  ? "bg-white dark:bg-primary-800 text-primary-900 dark:text-primary-50 shadow-sm"
                  : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"
              }`}
            >
              <Icon weight={chartType === type ? "duotone" : "regular"} className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div
        className="mx-auto max-w-6xl rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6 mb-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 200ms both` }}
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 rounded-full bg-accent-500" />
            <span className="text-xs text-primary-600 dark:text-primary-400">{metricA}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 rounded-full bg-secondary-500" />
            <span className="text-xs text-primary-600 dark:text-primary-400">{metricB}</span>
          </div>
        </div>
        <ChartSvg dataA={dataA} dataB={dataB} type={chartType} />
        <div className="flex justify-between mt-2">
          {DATA_POINTS.map((d) => (
            <span key={d.label} className="text-[10px] text-primary-400 dark:text-primary-500">{d.label}</span>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div
        className="mx-auto max-w-6xl rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 overflow-hidden mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 400ms both` }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-primary-200/60 dark:border-primary-800/60">
                {TABLE_COLUMNS.map((col, i) => (
                  <th
                    key={col}
                    onClick={() => handleSort(i)}
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400 cursor-pointer hover:text-primary-700 dark:hover:text-primary-200 transition-colors select-none"
                  >
                    <span className="inline-flex items-center gap-1">
                      {col}
                      {sortCol === i ? (
                        sortDir === "asc" ? <SortAscending weight="bold" className="w-3 h-3" /> : <SortDescending weight="bold" className="w-3 h-3" />
                      ) : null}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedTable.map((row, i) => (
                <tr
                  key={row.page}
                  className="border-b border-primary-100/40 dark:border-primary-800/30 hover:bg-primary-50/50 dark:hover:bg-primary-800/30 transition-colors"
                  style={{ animation: `fadeInUp 0.3s ${SPRING} ${500 + i * 50}ms both` }}
                >
                  <td className="px-4 py-3 font-medium text-primary-800 dark:text-primary-200">{row.page}</td>
                  <td className="px-4 py-3 text-primary-700 dark:text-primary-300 tabular-nums">{row.views.toLocaleString()}</td>
                  <td className="px-4 py-3 text-primary-700 dark:text-primary-300 tabular-nums">{row.uniques.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${row.bounce < 35 ? "text-accent-600 dark:text-accent-400" : row.bounce > 50 ? "text-error-600 dark:text-error-400" : "text-primary-600 dark:text-primary-400"}`}>
                      {row.bounce}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-primary-700 dark:text-primary-300 tabular-nums">{row.avgTime}</td>
                  <td className="px-4 py-3 text-primary-700 dark:text-primary-300 tabular-nums">{row.conversions.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scheduled Reports */}
      <div
        className="mx-auto max-w-6xl rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 600ms both` }}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 flex items-center gap-2">
            <ClockCounterClockwise weight="duotone" className="w-4 h-4 text-accent-500" />
            Scheduled Reports
          </h2>
          <button className="text-xs font-medium text-accent-600 dark:text-accent-400 hover:text-accent-700 dark:hover:text-accent-300 transition-colors">
            + New Schedule
          </button>
        </div>
        <div className="space-y-3">
          {SCHEDULED_REPORTS.map((report, i) => (
            <div
              key={report.name}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-primary-50/50 dark:bg-primary-800/30 border border-primary-100/60 dark:border-primary-800/40"
              style={{ animation: `fadeInUp 0.4s ${SPRING} ${700 + i * 80}ms both` }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-primary-800 dark:text-primary-200">{report.name}</p>
                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-xs text-primary-500 dark:text-primary-400">
                    <CalendarBlank weight="regular" className="w-3 h-3" />
                    {report.schedule}
                  </span>
                  <span className="text-xs text-primary-400 dark:text-primary-600">|</span>
                  <span className="text-xs text-primary-500 dark:text-primary-400">
                    Last: {report.lastRun}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {report.metrics.map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded-full bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300 text-[10px] font-medium">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-400 text-xs font-medium hover:bg-primary-200 dark:hover:bg-primary-700 transition-colors self-start">
                <Play weight="fill" className="w-3 h-3" />
                Run Now
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
