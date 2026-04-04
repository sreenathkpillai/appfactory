"use client";

import * as React from "react";
import {
  ArrowUp,
  ArrowDown,
  ArrowsClockwise,
  ChartLineUp,
  ChartBar,
  ChartLine,
  CalendarBlank,
  FileCsv,
  FilePdf,
  FileXls,
  Printer,
  PushPin,
  SortAscending,
  SortDescending,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ReportsViewerProps {
  appName?: string;
}

type ChartType = "line" | "bar" | "area";
type SortDir = "asc" | "desc";

interface KPI {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  change: number;
  format?: "currency" | "number" | "percent";
}

interface DataRow {
  month: string;
  revenue: number;
  users: number;
  conversions: number;
  churnRate: number;
}

interface Annotation {
  x: number;
  y: number;
  note: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes countUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes drawLine{0%{stroke-dashoffset:1200}100%{stroke-dashoffset:0}}
@keyframes gradientReveal{0%{opacity:0}100%{opacity:0.15}}
@keyframes barGrow{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}
@keyframes popIn{0%{opacity:0;transform:scale(0)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const KPI_DATA: KPI[] = [
  { label: "Total Revenue", value: 284600, prefix: "$", change: 12.4, format: "currency" },
  { label: "Active Users", value: 18420, change: 8.2, format: "number" },
  { label: "Conversion Rate", value: 4.8, suffix: "%", change: -1.3, format: "percent" },
  { label: "Avg Order Value", value: 67.5, prefix: "$", change: 5.1, format: "currency" },
];

const TABLE_DATA: DataRow[] = [
  { month: "Jan", revenue: 32400, users: 2100, conversions: 840, churnRate: 3.2 },
  { month: "Feb", revenue: 29800, users: 1950, conversions: 720, churnRate: 3.5 },
  { month: "Mar", revenue: 35200, users: 2400, conversions: 910, churnRate: 2.8 },
  { month: "Apr", revenue: 41800, users: 2800, conversions: 1050, churnRate: 2.4 },
  { month: "May", revenue: 38300, users: 2650, conversions: 980, churnRate: 2.9 },
  { month: "Jun", revenue: 45100, users: 3100, conversions: 1180, churnRate: 2.1 },
  { month: "Jul", revenue: 42400, users: 2950, conversions: 1120, churnRate: 2.5 },
  { month: "Aug", revenue: 49800, users: 3400, conversions: 1290, churnRate: 1.9 },
];

const COLUMNS: { key: keyof DataRow; label: string }[] = [
  { key: "month", label: "Month" },
  { key: "revenue", label: "Revenue" },
  { key: "users", label: "Users" },
  { key: "conversions", label: "Conversions" },
  { key: "churnRate", label: "Churn %" },
];

/* ------------------------------------------------------------------ */
/*  Animated number                                                    */
/* ------------------------------------------------------------------ */

function AnimatedValue({ value, prefix = "", suffix = "", format }: { value: number; prefix?: string; suffix?: string; format?: string }) {
  const [display, setDisplay] = React.useState(0);
  React.useEffect(() => {
    let start = 0;
    const duration = 1200;
    const startTime = performance.now();
    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = eased * value;
      setDisplay(start);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [value]);

  const formatted = format === "currency"
    ? display.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    : format === "percent"
      ? display.toFixed(1)
      : display.toLocaleString(undefined, { maximumFractionDigits: 0 });

  return <span>{prefix}{formatted}{suffix}</span>;
}

/* ------------------------------------------------------------------ */
/*  SVG Chart                                                          */
/* ------------------------------------------------------------------ */

function ChartSvg({ data, type, annotations, onChartClick }: {
  data: DataRow[];
  type: ChartType;
  annotations: Annotation[];
  onChartClick: (x: number, y: number) => void;
}) {
  const W = 720;
  const H = 260;
  const PAD = { top: 20, right: 20, bottom: 30, left: 50 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;

  const maxVal = Math.max(...data.map((d) => d.revenue));
  const points = data.map((d, i) => ({
    x: PAD.left + (i / (data.length - 1)) * chartW,
    y: PAD.top + chartH - (d.revenue / maxVal) * chartH,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x},${PAD.top + chartH} L${points[0].x},${PAD.top + chartH} Z`;
  const barW = chartW / data.length * 0.6;

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    onChartClick(x, y);
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto cursor-crosshair" onClick={handleClick}>
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
        const yPos = PAD.top + chartH * (1 - pct);
        return (
          <g key={pct}>
            <line x1={PAD.left} y1={yPos} x2={W - PAD.right} y2={yPos} stroke="currentColor" className="text-primary-200 dark:text-primary-800" strokeWidth="0.5" />
            <text x={PAD.left - 8} y={yPos + 3} textAnchor="end" className="text-[9px] fill-primary-400 dark:fill-primary-500">
              ${Math.round(maxVal * pct / 1000)}k
            </text>
          </g>
        );
      })}

      {/* X axis labels */}
      {data.map((d, i) => (
        <text key={d.month} x={points[i].x} y={H - 6} textAnchor="middle" className="text-[9px] fill-primary-400 dark:fill-primary-500">
          {d.month}
        </text>
      ))}

      {/* Chart body */}
      {type === "bar" ? (
        data.map((d, i) => {
          const barH = (d.revenue / maxVal) * chartH;
          const x = PAD.left + (i / (data.length - 1)) * chartW - barW / 2;
          return (
            <rect
              key={d.month}
              x={x}
              y={PAD.top + chartH - barH}
              width={barW}
              height={barH}
              rx={3}
              className="fill-primary-500 dark:fill-primary-400"
              style={{ transformOrigin: `${x + barW / 2}px ${PAD.top + chartH}px`, animation: `barGrow 0.6s ${SPRING} ${i * 60}ms both` }}
            />
          );
        })
      ) : (
        <>
          {type === "area" && (
            <path d={areaPath} className="fill-primary-500/15 dark:fill-primary-400/10" style={{ animation: `gradientReveal 0.8s ${SPRING} 400ms both` }} />
          )}
          <path
            d={linePath}
            fill="none"
            className="stroke-primary-500 dark:stroke-primary-400"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1200"
            style={{ animation: `drawLine 1.2s ${SPRING} both` }}
          />
          {points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="4"
              className="fill-white dark:fill-primary-900 stroke-primary-500 dark:stroke-primary-400"
              strokeWidth="2"
              style={{ animation: `popIn 0.3s ${SPRING} ${600 + i * 80}ms both` }}
            />
          ))}
        </>
      )}

      {/* Annotations */}
      {annotations.map((a, i) => (
        <g key={i} style={{ animation: `popIn 0.3s ${SPRING} both` }}>
          <circle cx={a.x} cy={a.y} r="6" className="fill-secondary-500 dark:fill-secondary-400" opacity="0.8" />
          <circle cx={a.x} cy={a.y} r="3" className="fill-white dark:fill-primary-900" />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ReportsViewer({ appName }: ReportsViewerProps) {
  const [chartType, setChartType] = React.useState<ChartType>("line");
  const [sortCol, setSortCol] = React.useState<number>(0);
  const [sortDir, setSortDir] = React.useState<SortDir>("asc");
  const [printMode, setPrintMode] = React.useState(false);
  const [annotations, setAnnotations] = React.useState<Annotation[]>([]);

  const handleSort = (colIdx: number) => {
    if (sortCol === colIdx) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(colIdx);
      setSortDir("asc");
    }
  };

  const sortedData = React.useMemo(() => {
    const col = COLUMNS[sortCol].key;
    return [...TABLE_DATA].sort((a, b) => {
      const aVal = a[col];
      const bVal = b[col];
      if (typeof aVal === "string" && typeof bVal === "string") return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      return sortDir === "asc" ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });
  }, [sortCol, sortDir]);

  const handleChartClick = (x: number, y: number) => {
    setAnnotations((prev) => [...prev, { x, y, note: `Note ${prev.length + 1}` }]);
  };

  const chartIcons: { type: ChartType; icon: React.ElementType; label: string }[] = [
    { type: "line", icon: ChartLine, label: "Line" },
    { type: "bar", icon: ChartBar, label: "Bar" },
    { type: "area", icon: ChartLineUp, label: "Area" },
  ];

  return (
    <div className={cn(
      "min-h-screen px-4 py-8 sm:px-6 lg:px-8",
      printMode
        ? "bg-white dark:bg-primary-950"
        : "bg-gradient-to-br from-primary-50 via-white to-secondary-50/30 dark:from-primary-950 dark:via-primary-950 dark:to-secondary-950/20"
    )}>
      <style>{KF}</style>

      {/* Header */}
      <div className="mx-auto max-w-6xl mb-6" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50 tracking-tight">
              Revenue Report{appName ? ` — ${appName}` : ""}
            </h1>
            <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">Jan 2026 - Aug 2026</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-100/80 dark:bg-primary-800/60 border border-primary-200/40 dark:border-primary-700/40">
              <CalendarBlank weight="regular" className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400" />
              <span className="text-xs font-medium text-primary-600 dark:text-primary-300">Jan 1 - Aug 31</span>
            </div>
            <button className="p-2 rounded-lg text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors active:scale-[0.98]">
              <ArrowsClockwise weight="bold" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mx-auto max-w-6xl grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {KPI_DATA.map((kpi, i) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5 hover:shadow-lg hover:shadow-primary-200/40 dark:hover:shadow-primary-900/40 hover:-translate-y-0.5 transition-all duration-300"
            style={{ animation: `fadeInUp 0.5s ${SPRING} ${100 + i * 80}ms both` }}
          >
            <p className="text-xs font-medium text-primary-500 dark:text-primary-400 mb-2">{kpi.label}</p>
            <p className="text-2xl font-bold text-primary-900 dark:text-primary-50 tabular-nums" style={{ animation: `countUp 0.6s ${SPRING} ${300 + i * 80}ms both` }}>
              <AnimatedValue value={kpi.value} prefix={kpi.prefix} suffix={kpi.suffix} format={kpi.format} />
            </p>
            <div className={cn("mt-2 inline-flex items-center gap-1 text-xs font-semibold", kpi.change > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400")}>
              {kpi.change > 0 ? <ArrowUp weight="bold" className="w-3 h-3" /> : <ArrowDown weight="bold" className="w-3 h-3" />}
              {Math.abs(kpi.change)}%
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div
        className="mx-auto max-w-6xl rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6 mb-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 400ms both` }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-primary-100/80 dark:bg-primary-800/60 border border-primary-200/40 dark:border-primary-700/40">
            {chartIcons.map(({ type, icon: Icon, label }) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                  chartType === type
                    ? "bg-white dark:bg-primary-700 text-primary-900 dark:text-primary-50 shadow-sm"
                    : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"
                )}
              >
                <Icon weight={chartType === type ? "duotone" : "regular"} className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
          {annotations.length > 0 && (
            <button
              onClick={() => setAnnotations([])}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200 transition-colors"
            >
              <X weight="bold" className="w-3 h-3" />
              Clear {annotations.length} annotation{annotations.length > 1 ? "s" : ""}
            </button>
          )}
        </div>
        <p className="text-[10px] text-primary-400 dark:text-primary-500 mb-2 flex items-center gap-1">
          <PushPin weight="fill" className="w-2.5 h-2.5" /> Click chart to add annotation
        </p>
        <ChartSvg data={TABLE_DATA} type={chartType} annotations={annotations} onChartClick={handleChartClick} />
      </div>

      {/* Data Table */}
      <div
        className="mx-auto max-w-6xl rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 overflow-hidden mb-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 500ms both` }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-primary-200/60 dark:border-primary-800/60">
                {COLUMNS.map((col, i) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(i)}
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400 cursor-pointer hover:text-primary-700 dark:hover:text-primary-200 transition-colors select-none"
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {sortCol === i ? (
                        sortDir === "asc" ? <SortAscending weight="bold" className="w-3 h-3" /> : <SortDescending weight="bold" className="w-3 h-3" />
                      ) : null}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedData.map((row, i) => (
                <tr
                  key={row.month}
                  className="border-b border-primary-100/40 dark:border-primary-800/30 hover:bg-primary-50/50 dark:hover:bg-primary-800/30 transition-colors"
                  style={{ animation: `fadeInUp 0.3s ${SPRING} ${600 + i * 40}ms both` }}
                >
                  <td className="px-4 py-3 font-medium text-primary-800 dark:text-primary-200">{row.month}</td>
                  <td className="px-4 py-3 text-primary-700 dark:text-primary-300 tabular-nums">${row.revenue.toLocaleString()}</td>
                  <td className="px-4 py-3 text-primary-700 dark:text-primary-300 tabular-nums">{row.users.toLocaleString()}</td>
                  <td className="px-4 py-3 text-primary-700 dark:text-primary-300 tabular-nums">{row.conversions.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={cn("text-xs font-medium", row.churnRate < 2.5 ? "text-emerald-600 dark:text-emerald-400" : row.churnRate > 3.0 ? "text-red-500 dark:text-red-400" : "text-primary-600 dark:text-primary-400")}>
                      {row.churnRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export Bar */}
      <div
        className="mx-auto max-w-6xl rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 700ms both` }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            {([
              { icon: FileCsv, label: "CSV", cls: "hover:border-emerald-400 dark:hover:border-emerald-600" },
              { icon: FilePdf, label: "PDF", cls: "hover:border-red-400 dark:hover:border-red-600" },
              { icon: FileXls, label: "XLSX", cls: "hover:border-secondary-400 dark:hover:border-secondary-600" },
            ] as const).map(({ icon: Icon, label, cls }) => (
              <button
                key={label}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-primary-200 dark:border-primary-700 text-primary-700 dark:text-primary-300 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
                  cls
                )}
              >
                <Icon weight="duotone" className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setPrintMode((v) => !v)}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 active:scale-[0.98]",
              printMode
                ? "bg-primary-900 text-white dark:bg-primary-100 dark:text-primary-900"
                : "border border-primary-200 dark:border-primary-700 text-primary-700 dark:text-primary-300"
            )}
          >
            <Printer weight="duotone" className="w-4 h-4" />
            {printMode ? "Exit Print View" : "Print Layout"}
          </button>
        </div>
      </div>
    </div>
  );
}
