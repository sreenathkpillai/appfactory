"use client";

import * as React from "react";
import {
  FileText,
  ChartLineUp,
  ChartBar,
  Users,
  Headset,
  Gear,
  Plus,
  Play,
  CopySimple,
  Trash,
  CalendarBlank,
  Clock,
  SpinnerGap,
  CheckCircle,
  Warning,
  FileCsv,
  FilePdf,
  FileXls,
  DownloadSimple,
  CaretDown,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ReportsDashboardProps {
  appName?: string;
}

type ReportStatus = "ready" | "generating" | "scheduled" | "failed";
type Frequency = "daily" | "weekly" | "monthly";

interface SavedReport {
  id: string;
  name: string;
  icon: React.ElementType;
  lastGenerated: string;
  frequency: Frequency;
  status: ReportStatus;
}

interface RecentExport {
  filename: string;
  format: "CSV" | "PDF" | "XLSX";
  size: string;
  date: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
@keyframes slideDown{0%{opacity:0;max-height:0;padding-top:0;padding-bottom:0}100%{opacity:1;max-height:600px;padding-top:1.25rem;padding-bottom:1.25rem}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const SAVED_REPORTS: SavedReport[] = [
  { id: "rev", name: "Revenue Summary", icon: ChartLineUp, lastGenerated: "Apr 3, 2026", frequency: "weekly", status: "ready" },
  { id: "growth", name: "User Growth", icon: Users, lastGenerated: "Apr 2, 2026", frequency: "monthly", status: "ready" },
  { id: "churn", name: "Churn Analysis", icon: ChartBar, lastGenerated: "Apr 3, 2026", frequency: "daily", status: "generating" },
  { id: "features", name: "Feature Usage", icon: Gear, lastGenerated: "Mar 31, 2026", frequency: "weekly", status: "scheduled" },
  { id: "support", name: "Support Metrics", icon: Headset, lastGenerated: "Apr 1, 2026", frequency: "monthly", status: "ready" },
  { id: "pipeline", name: "Sales Pipeline", icon: FileText, lastGenerated: "Mar 28, 2026", frequency: "weekly", status: "failed" },
];

const RECENT_EXPORTS: RecentExport[] = [
  { filename: "revenue-summary-q1-2026.csv", format: "CSV", size: "2.4 MB", date: "Apr 3" },
  { filename: "user-growth-march.pdf", format: "PDF", size: "1.1 MB", date: "Apr 2" },
  { filename: "churn-analysis-weekly.xlsx", format: "XLSX", size: "890 KB", date: "Apr 1" },
  { filename: "feature-usage-full.pdf", format: "PDF", size: "3.2 MB", date: "Mar 31" },
];

const DATA_SOURCES = ["All Revenue", "Product Analytics", "User Database", "Support Tickets", "Marketing Funnel"];
const METRIC_OPTIONS = ["Revenue", "MRR", "Users", "Churn Rate", "Conversion Rate", "NPS Score", "Sessions", "Bounce Rate"];
const CHART_TYPES = ["Line", "Bar", "Area", "Pie"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const freqColor: Record<Frequency, string> = {
  daily: "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-300",
  weekly: "bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-300",
  monthly: "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-800 dark:text-tertiary-300",
};

const statusBadge: Record<ReportStatus, { label: string; cls: string; spinning?: boolean }> = {
  ready: { label: "Ready", cls: "text-emerald-600 dark:text-emerald-400" },
  generating: { label: "Generating", cls: "text-amber-600 dark:text-amber-400", spinning: true },
  scheduled: { label: "Scheduled", cls: "text-secondary-600 dark:text-secondary-400" },
  failed: { label: "Failed", cls: "text-red-500 dark:text-red-400" },
};

const formatIcon: Record<string, React.ElementType> = { CSV: FileCsv, PDF: FilePdf, XLSX: FileXls };

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ReportsDashboard({ appName }: ReportsDashboardProps) {
  const [showBuilder, setShowBuilder] = React.useState(false);
  const [builderName, setBuilderName] = React.useState("");
  const [builderSource, setBuilderSource] = React.useState(DATA_SOURCES[0]);
  const [selectedMetrics, setSelectedMetrics] = React.useState<string[]>(["Revenue", "Users"]);
  const [chartType, setChartType] = React.useState("Line");

  const toggleMetric = (m: string) => {
    setSelectedMetrics((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50/30 dark:from-primary-950 dark:via-primary-950 dark:to-secondary-950/20 px-4 py-8 sm:px-6 lg:px-8">
      <style>{KF}</style>

      {/* Header */}
      <div className="mx-auto max-w-6xl mb-8" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50 tracking-tight">
              Reports{appName ? ` — ${appName}` : ""}
            </h1>
            <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">Build, schedule, and export data reports</p>
          </div>
          <button
            onClick={() => setShowBuilder((v) => !v)}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300",
              "bg-primary-900 text-white dark:bg-primary-100 dark:text-primary-900",
              "hover:shadow-lg hover:shadow-primary-900/20 dark:hover:shadow-primary-100/20",
              "active:scale-[0.98]"
            )}
          >
            {showBuilder ? <X weight="bold" className="w-4 h-4" /> : <Plus weight="bold" className="w-4 h-4" />}
            {showBuilder ? "Cancel" : "Create Report"}
          </button>
        </div>
      </div>

      {/* Builder form */}
      {showBuilder && (
        <div
          className="mx-auto max-w-6xl mb-8 rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 overflow-hidden"
          style={{ animation: `scaleIn 0.4s ${SPRING} both` }}
        >
          <div className="p-5 sm:p-6 space-y-5">
            <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100">New Report</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-1.5">Report Name</label>
                <input
                  value={builderName}
                  onChange={(e) => setBuilderName(e.target.value)}
                  placeholder="Q1 Revenue Summary"
                  className="w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-800 px-3 py-2 text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40 transition-shadow"
                />
              </div>
              <div className="relative">
                <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-1.5">Data Source</label>
                <select
                  value={builderSource}
                  onChange={(e) => setBuilderSource(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-800 px-3 py-2 text-sm text-primary-900 dark:text-primary-100 focus:outline-none focus:ring-2 focus:ring-primary-500/40 transition-shadow"
                >
                  {DATA_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <CaretDown weight="bold" className="absolute right-3 top-[2.15rem] w-3.5 h-3.5 text-primary-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-2">Date Range</label>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-primary-100/80 dark:bg-primary-800/60 border border-primary-200/40 dark:border-primary-700/40">
                {["7d", "30d", "90d", "12m", "Custom"].map((r) => (
                  <button
                    key={r}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-primary-600 dark:text-primary-400 hover:bg-white dark:hover:bg-primary-700 transition-colors"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-2">Metrics</label>
              <div className="flex flex-wrap gap-2">
                {METRIC_OPTIONS.map((m) => (
                  <button
                    key={m}
                    onClick={() => toggleMetric(m)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200",
                      selectedMetrics.includes(m)
                        ? "bg-primary-900 text-white border-primary-900 dark:bg-primary-100 dark:text-primary-900 dark:border-primary-100"
                        : "bg-white dark:bg-primary-800 text-primary-600 dark:text-primary-400 border-primary-200 dark:border-primary-700 hover:border-primary-400 dark:hover:border-primary-500"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-2">Chart Type</label>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-primary-100/80 dark:bg-primary-800/60 border border-primary-200/40 dark:border-primary-700/40">
                {CHART_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setChartType(t)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                      chartType === t
                        ? "bg-white dark:bg-primary-700 text-primary-900 dark:text-primary-50 shadow-sm"
                        : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-900 text-white dark:bg-primary-100 dark:text-primary-900 text-sm font-semibold hover:shadow-lg hover:shadow-primary-900/20 dark:hover:shadow-primary-100/20 active:scale-[0.98] transition-all duration-300">
                <Play weight="fill" className="w-3.5 h-3.5" />
                Generate Now
              </button>
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-primary-200 dark:border-primary-700 text-primary-700 dark:text-primary-300 text-sm font-medium hover:bg-primary-50 dark:hover:bg-primary-800 active:scale-[0.98] transition-all duration-300">
                <Clock weight="regular" className="w-3.5 h-3.5" />
                Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Cards Grid */}
      <div className="mx-auto max-w-6xl mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SAVED_REPORTS.map((report, i) => {
            const Icon = report.icon;
            const badge = statusBadge[report.status];
            return (
              <div
                key={report.id}
                className="group relative rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5 hover:shadow-lg hover:shadow-primary-200/40 dark:hover:shadow-primary-900/40 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300"
                style={{ animation: `fadeInUp 0.5s ${SPRING} ${100 + i * 70}ms both` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-800 flex items-center justify-center">
                    <Icon weight="duotone" className="w-5 h-5 text-primary-600 dark:text-primary-300" />
                  </div>
                  <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", badge.cls)}>
                    {badge.spinning ? (
                      <SpinnerGap weight="bold" className="w-3 h-3" style={{ animation: "spin 1s linear infinite" }} />
                    ) : report.status === "ready" ? (
                      <CheckCircle weight="fill" className="w-3 h-3" />
                    ) : report.status === "failed" ? (
                      <Warning weight="fill" className="w-3 h-3" />
                    ) : (
                      <Clock weight="fill" className="w-3 h-3" />
                    )}
                    {badge.label}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-1">{report.name}</h3>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs text-primary-500 dark:text-primary-400 flex items-center gap-1">
                    <CalendarBlank weight="regular" className="w-3 h-3" />
                    {report.lastGenerated}
                  </span>
                  <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize", freqColor[report.frequency])}>
                    {report.frequency}
                  </span>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors">
                    <Play weight="fill" className="w-3 h-3" /> Run
                  </button>
                  <button className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors">
                    <Clock weight="regular" className="w-3 h-3" /> Schedule
                  </button>
                  <button className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors">
                    <CopySimple weight="regular" className="w-3 h-3" /> Duplicate
                  </button>
                  <button className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    <Trash weight="regular" className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Exports */}
      <div
        className="mx-auto max-w-6xl rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 overflow-hidden"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 600ms both` }}
      >
        <div className="px-5 py-4 border-b border-primary-200/60 dark:border-primary-800/60">
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 flex items-center gap-2">
            <DownloadSimple weight="duotone" className="w-4 h-4 text-secondary-500" />
            Recent Exports
          </h2>
        </div>
        <div className="divide-y divide-primary-100/60 dark:divide-primary-800/40">
          {RECENT_EXPORTS.map((exp, i) => {
            const FormatIcon = formatIcon[exp.format];
            return (
              <div
                key={exp.filename}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-primary-50/50 dark:hover:bg-primary-800/30 transition-colors"
                style={{ animation: `fadeInUp 0.3s ${SPRING} ${700 + i * 60}ms both` }}
              >
                <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-800 flex items-center justify-center flex-shrink-0">
                  <FormatIcon weight="duotone" className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-primary-800 dark:text-primary-200 truncate">{exp.filename}</p>
                  <p className="text-xs text-primary-400 dark:text-primary-500">{exp.size} &middot; {exp.date}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-400">
                  {exp.format}
                </span>
                <button className="p-2 rounded-lg text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors">
                  <DownloadSimple weight="bold" className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
