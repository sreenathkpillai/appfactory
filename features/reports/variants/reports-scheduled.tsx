"use client";

import * as React from "react";
import {
  CalendarBlank,
  Clock,
  Plus,
  CaretDown,
  CaretRight,
  CheckCircle,
  XCircle,
  DownloadSimple,
  ToggleLeft,
  ToggleRight,
  UserCircle,
  Play,
  PencilSimple,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ReportsScheduledProps {
  appName?: string;
}

type Frequency = "daily" | "weekly" | "monthly";
type RunStatus = "success" | "failed";

interface Recipient {
  name: string;
  initials: string;
  color: string;
}

interface RunHistoryEntry {
  date: string;
  status: RunStatus;
  downloadLabel: string;
}

interface ScheduledReport {
  id: string;
  name: string;
  frequency: Frequency;
  time: string;
  nextRun: string;
  recipients: Recipient[];
  enabled: boolean;
  history: RunHistoryEntry[];
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:500px}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const RECIPIENTS_POOL: Recipient[] = [
  { name: "Sarah Chen", initials: "SC", color: "bg-primary-500" },
  { name: "Marcus Webb", initials: "MW", color: "bg-secondary-500" },
  { name: "Priya Patel", initials: "PP", color: "bg-tertiary-500" },
  { name: "James Liu", initials: "JL", color: "bg-primary-600" },
  { name: "Emma Torres", initials: "ET", color: "bg-secondary-600" },
];

const SCHEDULED_REPORTS: ScheduledReport[] = [
  {
    id: "rev-weekly",
    name: "Revenue Summary",
    frequency: "weekly",
    time: "08:00 AM",
    nextRun: "Apr 7, 2026",
    recipients: [RECIPIENTS_POOL[0], RECIPIENTS_POOL[1], RECIPIENTS_POOL[3]],
    enabled: true,
    history: [
      { date: "Mar 31", status: "success", downloadLabel: "revenue-mar31.pdf" },
      { date: "Mar 24", status: "success", downloadLabel: "revenue-mar24.pdf" },
      { date: "Mar 17", status: "failed", downloadLabel: "" },
      { date: "Mar 10", status: "success", downloadLabel: "revenue-mar10.pdf" },
      { date: "Mar 3", status: "success", downloadLabel: "revenue-mar03.pdf" },
    ],
  },
  {
    id: "growth-daily",
    name: "User Growth",
    frequency: "daily",
    time: "06:00 AM",
    nextRun: "Apr 5, 2026",
    recipients: [RECIPIENTS_POOL[0], RECIPIENTS_POOL[2]],
    enabled: true,
    history: [
      { date: "Apr 4", status: "success", downloadLabel: "growth-apr04.csv" },
      { date: "Apr 3", status: "success", downloadLabel: "growth-apr03.csv" },
      { date: "Apr 2", status: "success", downloadLabel: "growth-apr02.csv" },
      { date: "Apr 1", status: "success", downloadLabel: "growth-apr01.csv" },
      { date: "Mar 31", status: "success", downloadLabel: "growth-mar31.csv" },
    ],
  },
  {
    id: "churn-monthly",
    name: "Churn Analysis",
    frequency: "monthly",
    time: "09:00 AM",
    nextRun: "May 1, 2026",
    recipients: [RECIPIENTS_POOL[1], RECIPIENTS_POOL[3], RECIPIENTS_POOL[4]],
    enabled: false,
    history: [
      { date: "Apr 1", status: "success", downloadLabel: "churn-apr.xlsx" },
      { date: "Mar 1", status: "success", downloadLabel: "churn-mar.xlsx" },
      { date: "Feb 1", status: "failed", downloadLabel: "" },
      { date: "Jan 1", status: "success", downloadLabel: "churn-jan.xlsx" },
      { date: "Dec 1", status: "success", downloadLabel: "churn-dec.xlsx" },
    ],
  },
  {
    id: "support-weekly",
    name: "Support Metrics",
    frequency: "weekly",
    time: "07:30 AM",
    nextRun: "Apr 7, 2026",
    recipients: [RECIPIENTS_POOL[2], RECIPIENTS_POOL[4]],
    enabled: true,
    history: [
      { date: "Mar 31", status: "success", downloadLabel: "support-mar31.pdf" },
      { date: "Mar 24", status: "success", downloadLabel: "support-mar24.pdf" },
      { date: "Mar 17", status: "success", downloadLabel: "support-mar17.pdf" },
      { date: "Mar 10", status: "success", downloadLabel: "support-mar10.pdf" },
      { date: "Mar 3", status: "failed", downloadLabel: "" },
    ],
  },
  {
    id: "features-monthly",
    name: "Feature Usage",
    frequency: "monthly",
    time: "10:00 AM",
    nextRun: "May 1, 2026",
    recipients: [RECIPIENTS_POOL[0], RECIPIENTS_POOL[1], RECIPIENTS_POOL[2], RECIPIENTS_POOL[3]],
    enabled: true,
    history: [
      { date: "Apr 1", status: "success", downloadLabel: "features-apr.xlsx" },
      { date: "Mar 1", status: "success", downloadLabel: "features-mar.xlsx" },
      { date: "Feb 1", status: "success", downloadLabel: "features-feb.xlsx" },
      { date: "Jan 1", status: "success", downloadLabel: "features-jan.xlsx" },
      { date: "Dec 1", status: "success", downloadLabel: "features-dec.xlsx" },
    ],
  },
];

const CALENDAR_DAYS = Array.from({ length: 30 }, (_, i) => i + 1);
const UPCOMING_RUNS = [
  { day: 5, name: "User Growth" },
  { day: 7, name: "Revenue Summary" },
  { day: 7, name: "Support Metrics" },
  { day: 12, name: "User Growth" },
  { day: 14, name: "Revenue Summary" },
];

/* ------------------------------------------------------------------ */
/*  Frequency badge                                                    */
/* ------------------------------------------------------------------ */

const freqBadge: Record<Frequency, { cls: string }> = {
  daily: { cls: "bg-primary-100 text-primary-700 dark:bg-primary-800/60 dark:text-primary-300" },
  weekly: { cls: "bg-secondary-100 text-secondary-700 dark:bg-secondary-800/60 dark:text-secondary-300" },
  monthly: { cls: "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-800/60 dark:text-tertiary-300" },
};

/* ------------------------------------------------------------------ */
/*  Mini Calendar                                                      */
/* ------------------------------------------------------------------ */

function MiniCalendar() {
  const runDays = new Set(UPCOMING_RUNS.map((r) => r.day));
  const today = 4;

  return (
    <div className="rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5">
      <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-100 flex items-center gap-2 mb-4">
        <CalendarBlank weight="duotone" className="w-4 h-4 text-secondary-500" />
        April 2026
      </h3>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <span key={d} className="text-center text-[10px] font-medium text-primary-400 dark:text-primary-500 py-1">{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {/* offset: April 2026 starts on Wednesday (index 3) */}
        {Array.from({ length: 3 }, (_, i) => (
          <span key={`pad-${i}`} />
        ))}
        {CALENDAR_DAYS.map((day) => {
          const isToday = day === today;
          const hasRun = runDays.has(day);
          return (
            <div
              key={day}
              className={cn(
                "relative w-full aspect-square flex items-center justify-center rounded-lg text-xs transition-colors",
                isToday
                  ? "bg-primary-900 text-white dark:bg-primary-100 dark:text-primary-900 font-bold"
                  : hasRun
                    ? "bg-secondary-100 dark:bg-secondary-900/40 text-secondary-700 dark:text-secondary-300 font-medium"
                    : "text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-800/40"
              )}
            >
              {day}
              {hasRun && !isToday && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-secondary-500 dark:bg-secondary-400" />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">Upcoming</p>
        {UPCOMING_RUNS.slice(0, 4).map((r, i) => (
          <div key={`${r.day}-${r.name}`} className="flex items-center gap-2">
            <span className="text-xs font-medium text-primary-500 dark:text-primary-400 w-10">Apr {r.day}</span>
            <span className="text-xs text-primary-700 dark:text-primary-300">{r.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ReportsScheduled({ appName }: ReportsScheduledProps) {
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [toggles, setToggles] = React.useState<Record<string, boolean>>(
    Object.fromEntries(SCHEDULED_REPORTS.map((r) => [r.id, r.enabled]))
  );

  const handleToggle = (id: string) => {
    setToggles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-tertiary-50/20 dark:from-primary-950 dark:via-primary-950 dark:to-tertiary-950/10 px-4 py-8 sm:px-6 lg:px-8">
      <style>{KF}</style>

      {/* Header */}
      <div className="mx-auto max-w-6xl mb-8" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50 tracking-tight">
              Scheduled Reports{appName ? ` — ${appName}` : ""}
            </h1>
            <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">Manage automated report generation and delivery</p>
          </div>
          <button className={cn(
            "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300",
            "bg-primary-900 text-white dark:bg-primary-100 dark:text-primary-900",
            "hover:shadow-lg hover:shadow-primary-900/20 dark:hover:shadow-primary-100/20",
            "active:scale-[0.98]"
          )}>
            <Plus weight="bold" className="w-4 h-4" />
            New Schedule
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
        {/* Schedule Table */}
        <div className="space-y-3">
          {SCHEDULED_REPORTS.map((report, i) => {
            const isExpanded = expanded === report.id;
            const isEnabled = toggles[report.id];
            return (
              <div
                key={report.id}
                className={cn(
                  "rounded-2xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border transition-all duration-300",
                  isExpanded
                    ? "border-primary-300 dark:border-primary-600 shadow-lg shadow-primary-200/30 dark:shadow-primary-900/30"
                    : "border-primary-200/60 dark:border-primary-800/60 hover:shadow-md hover:shadow-primary-200/20 dark:hover:shadow-primary-900/20"
                )}
                style={{ animation: `fadeInUp 0.5s ${SPRING} ${100 + i * 70}ms both` }}
              >
                {/* Main row */}
                <div className="flex items-center gap-4 p-5">
                  <button
                    onClick={() => setExpanded(isExpanded ? null : report.id)}
                    className="flex-shrink-0 p-1 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors"
                  >
                    {isExpanded
                      ? <CaretDown weight="bold" className="w-4 h-4 text-primary-500 dark:text-primary-400 transition-transform" />
                      : <CaretRight weight="bold" className="w-4 h-4 text-primary-500 dark:text-primary-400 transition-transform" />
                    }
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className={cn("text-sm font-semibold", isEnabled ? "text-primary-800 dark:text-primary-100" : "text-primary-400 dark:text-primary-600")}>{report.name}</h3>
                      <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize", freqBadge[report.frequency].cls)}>
                        {report.frequency}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-primary-500 dark:text-primary-400">
                      <span className="flex items-center gap-1">
                        <Clock weight="regular" className="w-3 h-3" />
                        {report.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarBlank weight="regular" className="w-3 h-3" />
                        Next: {report.nextRun}
                      </span>
                    </div>
                  </div>

                  {/* Recipients */}
                  <div className="hidden sm:flex items-center -space-x-2">
                    {report.recipients.slice(0, 3).map((r) => (
                      <div
                        key={r.initials}
                        title={r.name}
                        className={cn("w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white dark:ring-primary-900", r.color)}
                      >
                        {r.initials}
                      </div>
                    ))}
                    {report.recipients.length > 3 && (
                      <div className="w-7 h-7 rounded-full bg-primary-200 dark:bg-primary-700 flex items-center justify-center text-[10px] font-bold text-primary-600 dark:text-primary-300 ring-2 ring-white dark:ring-primary-900">
                        +{report.recipients.length - 3}
                      </div>
                    )}
                  </div>

                  {/* Toggle */}
                  <button
                    onClick={() => handleToggle(report.id)}
                    className="flex-shrink-0 transition-colors"
                    title={isEnabled ? "Disable" : "Enable"}
                  >
                    {isEnabled ? (
                      <ToggleRight weight="fill" className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                    ) : (
                      <ToggleLeft weight="fill" className="w-8 h-8 text-primary-300 dark:text-primary-700" />
                    )}
                  </button>
                </div>

                {/* Expanded section */}
                {isExpanded && (
                  <div
                    className="border-t border-primary-200/60 dark:border-primary-800/60 px-5 py-5"
                    style={{ animation: `scaleIn 0.3s ${SPRING} both` }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Edit controls */}
                      <div className="space-y-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500 flex items-center gap-1.5">
                          <PencilSimple weight="bold" className="w-3 h-3" />
                          Schedule Settings
                        </h4>
                        <div>
                          <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-1.5">Frequency</label>
                          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-primary-100/80 dark:bg-primary-800/60 border border-primary-200/40 dark:border-primary-700/40">
                            {(["daily", "weekly", "monthly"] as Frequency[]).map((f) => (
                              <button
                                key={f}
                                className={cn(
                                  "px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all duration-200",
                                  report.frequency === f
                                    ? "bg-white dark:bg-primary-700 text-primary-900 dark:text-primary-50 shadow-sm"
                                    : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"
                                )}
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="relative">
                          <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-1.5">Time</label>
                          <input
                            type="time"
                            defaultValue={report.time.includes("AM") ? report.time.replace(" AM", "") : report.time.replace(" PM", "")}
                            className="rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-800 px-3 py-2 text-sm text-primary-900 dark:text-primary-100 focus:outline-none focus:ring-2 focus:ring-primary-500/40 transition-shadow"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-2">Recipients</label>
                          <div className="flex flex-wrap gap-2">
                            {report.recipients.map((r) => (
                              <span
                                key={r.initials}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-100 dark:bg-primary-800 text-xs font-medium text-primary-700 dark:text-primary-300"
                              >
                                <UserCircle weight="fill" className="w-3.5 h-3.5" />
                                {r.name}
                              </span>
                            ))}
                            <button className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-dashed border-primary-300 dark:border-primary-600 text-xs font-medium text-primary-500 dark:text-primary-400 hover:border-primary-400 dark:hover:border-primary-500 transition-colors">
                              <Plus weight="bold" className="w-3 h-3" /> Add
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Run history */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500 flex items-center gap-1.5">
                          <Clock weight="bold" className="w-3 h-3" />
                          Run History
                        </h4>
                        <div className="space-y-2">
                          {report.history.map((run, ri) => (
                            <div
                              key={run.date}
                              className="flex items-center gap-3 p-2.5 rounded-lg bg-primary-50/50 dark:bg-primary-800/30"
                              style={{ animation: `fadeInUp 0.3s ${SPRING} ${ri * 50}ms both` }}
                            >
                              {run.status === "success" ? (
                                <CheckCircle weight="fill" className="w-4 h-4 text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
                              ) : (
                                <XCircle weight="fill" className="w-4 h-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                              )}
                              <span className="text-xs font-medium text-primary-700 dark:text-primary-300 flex-1">{run.date}</span>
                              {run.status === "success" && run.downloadLabel && (
                                <button className="inline-flex items-center gap-1 text-xs font-medium text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200 transition-colors">
                                  <DownloadSimple weight="bold" className="w-3 h-3" />
                                  {run.downloadLabel}
                                </button>
                              )}
                              {run.status === "failed" && (
                                <span className="text-xs text-red-500 dark:text-red-400 font-medium">Failed</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-900 text-white dark:bg-primary-100 dark:text-primary-900 text-sm font-semibold hover:shadow-lg hover:shadow-primary-900/20 dark:hover:shadow-primary-100/20 active:scale-[0.98] transition-all duration-300">
                        <Play weight="fill" className="w-3.5 h-3.5" />
                        Run Now
                      </button>
                      <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-primary-200 dark:border-primary-700 text-primary-700 dark:text-primary-300 text-sm font-medium hover:bg-primary-50 dark:hover:bg-primary-800 active:scale-[0.98] transition-all duration-300">
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mini Calendar Sidebar */}
        <div className="order-first lg:order-last" style={{ animation: `fadeInUp 0.5s ${SPRING} 300ms both` }}>
          <MiniCalendar />
        </div>
      </div>
    </div>
  );
}
