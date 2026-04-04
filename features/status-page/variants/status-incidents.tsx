"use client";

import * as React from "react";
import {
  Warning,
  Fire,
  Lightning,
  Info,
  CheckCircle,
  MagnifyingGlass,
  Eye,
  Target,
  ArrowRight,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Flag,
  Clock,
  ChatDots,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Severity = "critical" | "major" | "minor";
type IncidentStatus = "investigating" | "identified" | "monitoring" | "resolved";

interface IncidentUpdate {
  id: string;
  timestamp: string;
  status: IncidentStatus;
  message: string;
}

interface Incident {
  id: string;
  title: string;
  status: IncidentStatus;
  severity: Severity;
  affectedServices: string[];
  createdAt: string;
  resolvedAt?: string;
  postMortemUrl?: string;
  updates: IncidentUpdate[];
}

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
@keyframes slideIn{0%{opacity:0;transform:translateX(-8px)}100%{opacity:1;transform:translateX(0)}}`;

/* ------------------------------------------------------------------ */
/*  Status & severity configs                                          */
/* ------------------------------------------------------------------ */

const SEVERITY_CONFIG: Record<Severity, { icon: typeof Fire; label: string; bg: string; text: string; dot: string }> = {
  critical: {
    icon: Fire,
    label: "Critical",
    bg: "bg-error-100 dark:bg-error-900/40",
    text: "text-error-700 dark:text-error-300",
    dot: "bg-error-500",
  },
  major: {
    icon: Warning,
    label: "Major",
    bg: "bg-warning-100 dark:bg-warning-900/40",
    text: "text-warning-700 dark:text-warning-300",
    dot: "bg-warning-500",
  },
  minor: {
    icon: Info,
    label: "Minor",
    bg: "bg-primary-100 dark:bg-primary-900/40",
    text: "text-primary-700 dark:text-primary-300",
    dot: "bg-primary-500",
  },
};

const STATUS_ICON: Record<IncidentStatus, typeof MagnifyingGlass> = {
  investigating: MagnifyingGlass,
  identified: Target,
  monitoring: Eye,
  resolved: CheckCircle,
};

const STATUS_STYLES: Record<IncidentStatus, { bg: string; text: string }> = {
  investigating: { bg: "bg-error-100 dark:bg-error-900/40", text: "text-error-700 dark:text-error-300" },
  identified: { bg: "bg-warning-100 dark:bg-warning-900/40", text: "text-warning-700 dark:text-warning-300" },
  monitoring: { bg: "bg-primary-100 dark:bg-primary-900/40", text: "text-primary-700 dark:text-primary-300" },
  resolved: { bg: "bg-success-100 dark:bg-success-900/40", text: "text-success-700 dark:text-success-300" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ACTIVE_INCIDENTS: Incident[] = [
  {
    id: "inc-101",
    title: "Elevated error rates on authentication service",
    status: "monitoring",
    severity: "major",
    affectedServices: ["Authentication", "Dashboard"],
    createdAt: "2026-04-04T12:30:00Z",
    updates: [
      { id: "u3", timestamp: "2026-04-04T14:45:00Z", status: "monitoring", message: "The fix has been deployed to production. Error rates are returning to normal levels. Continuing to monitor." },
      { id: "u2", timestamp: "2026-04-04T13:50:00Z", status: "identified", message: "Root cause identified: a misconfigured connection pool limit on the auth service was causing cascading timeouts under load." },
      { id: "u1", timestamp: "2026-04-04T12:30:00Z", status: "investigating", message: "We are investigating elevated 5xx error rates on the authentication service. Some users may experience failed login attempts." },
    ],
  },
];

const PAST_INCIDENTS: Incident[] = [
  {
    id: "inc-100",
    title: "CDN cache invalidation delays",
    status: "resolved",
    severity: "minor",
    affectedServices: ["CDN"],
    createdAt: "2026-04-02T09:00:00Z",
    resolvedAt: "2026-04-02T10:15:00Z",
    postMortemUrl: "#",
    updates: [
      { id: "u4", timestamp: "2026-04-02T10:15:00Z", status: "resolved", message: "Cache invalidation is functioning normally. Issue resolved." },
      { id: "u3", timestamp: "2026-04-02T09:50:00Z", status: "monitoring", message: "Deployed a fix for the invalidation queue. Monitoring propagation times." },
      { id: "u2", timestamp: "2026-04-02T09:25:00Z", status: "identified", message: "Identified a backlog in the cache invalidation queue caused by a recent deployment." },
      { id: "u1", timestamp: "2026-04-02T09:00:00Z", status: "investigating", message: "Reports of stale content being served from CDN edges." },
    ],
  },
  {
    id: "inc-99",
    title: "Database failover triggered unexpectedly",
    status: "resolved",
    severity: "critical",
    affectedServices: ["Database", "API", "Dashboard"],
    createdAt: "2026-03-28T03:15:00Z",
    resolvedAt: "2026-03-28T04:30:00Z",
    postMortemUrl: "#",
    updates: [
      { id: "u3", timestamp: "2026-03-28T04:30:00Z", status: "resolved", message: "All services restored. Failover was caused by a network partition in the primary availability zone." },
      { id: "u2", timestamp: "2026-03-28T03:45:00Z", status: "identified", message: "Database has failed over to secondary replica. Investigating the trigger cause." },
      { id: "u1", timestamp: "2026-03-28T03:15:00Z", status: "investigating", message: "Automated alerts fired for database connectivity issues. Investigating." },
    ],
  },
  {
    id: "inc-98",
    title: "Email delivery delays for transactional emails",
    status: "resolved",
    severity: "minor",
    affectedServices: ["Email"],
    createdAt: "2026-03-25T14:00:00Z",
    resolvedAt: "2026-03-25T15:30:00Z",
    updates: [
      { id: "u2", timestamp: "2026-03-25T15:30:00Z", status: "resolved", message: "Email queue backlog cleared. Delivery times back to normal." },
      { id: "u1", timestamp: "2026-03-25T14:00:00Z", status: "investigating", message: "Transactional emails experiencing 10-15 minute delays." },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function computeDuration(start: string, end?: string): string {
  const s = new Date(start).getTime();
  const e = end ? new Date(end).getTime() : Date.now();
  const mins = Math.round((e - s) / 60_000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rm = mins % 60;
  return rm > 0 ? `${hrs}h ${rm}m` : `${hrs}h`;
}

function groupByDate(incidents: Incident[]): [string, Incident[]][] {
  const map = new Map<string, Incident[]>();
  for (const inc of incidents) {
    const key = new Date(inc.createdAt).toISOString().split("T")[0];
    const group = map.get(key) ?? [];
    group.push(inc);
    map.set(key, group);
  }
  return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function IncidentCard({ incident, index, isActive }: { incident: Incident; index: number; isActive: boolean }) {
  const [expanded, setExpanded] = React.useState(isActive);
  const sevCfg = SEVERITY_CONFIG[incident.severity];
  const SevIcon = sevCfg.icon;
  const duration = computeDuration(incident.createdAt, incident.resolvedAt);

  return (
    <div
      className={cn(
        "rounded-xl border bg-white dark:bg-secondary-900/60 overflow-hidden",
        "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-900/50",
        "transition-all duration-300 hover:shadow-md",
        isActive ? "border-warning-200 dark:border-warning-800" : "border-secondary-200 dark:border-secondary-800"
      )}
      style={{ animation: `fadeInUp 0.4s ${SPRING} ${index * 60}ms both`, transitionTimingFunction: SPRING }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 active:scale-[0.98] transition-transform duration-200"
        style={{ transitionTimingFunction: SPRING }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span
              className={cn("mt-1 h-2.5 w-2.5 rounded-full flex-shrink-0", sevCfg.dot)}
              style={isActive ? { animation: "pulse 2s ease-in-out infinite" } : undefined}
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{incident.title}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full", sevCfg.bg, sevCfg.text)}>
                  <SevIcon weight="bold" className="h-3 w-3" />
                  {sevCfg.label}
                </span>
                <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full capitalize", STATUS_STYLES[incident.status].bg, STATUS_STYLES[incident.status].text)}>
                  {incident.status}
                </span>
                <span className="text-[11px] text-secondary-400 dark:text-secondary-500 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {duration}
                </span>
              </div>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                {incident.affectedServices.join(" · ")}
              </p>
            </div>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-secondary-100 dark:border-secondary-800 px-4 pb-4 pt-3">
          <div className="space-y-4">
            {incident.updates.map((upd, uIdx) => {
              const StIcon = STATUS_ICON[upd.status];
              const stStyle = STATUS_STYLES[upd.status];
              return (
                <div
                  key={upd.id}
                  className="flex gap-3"
                  style={{ animation: `slideIn 0.3s ${SPRING} ${uIdx * 40}ms both` }}
                >
                  <div className="flex flex-col items-center">
                    <div className={cn("flex items-center justify-center h-6 w-6 rounded-full", stStyle.bg)}>
                      <StIcon weight="bold" className={cn("h-3 w-3", stStyle.text)} />
                    </div>
                    {uIdx < incident.updates.length - 1 && <div className="w-px flex-1 bg-secondary-200 dark:bg-secondary-700 mt-1" />}
                  </div>
                  <div className="pb-2 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={cn("text-xs font-semibold capitalize", stStyle.text)}>{upd.status}</span>
                      <span className="text-[10px] text-secondary-400 dark:text-secondary-500">{formatDateTime(upd.timestamp)}</span>
                    </div>
                    <p className="text-sm text-secondary-600 dark:text-secondary-300 leading-relaxed">{upd.message}</p>
                  </div>
                </div>
              );
            })}
          </div>
          {incident.postMortemUrl && (
            <a
              href={incident.postMortemUrl}
              className="inline-flex items-center gap-1.5 mt-3 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              Read Post-Mortem
              <ArrowRight className="h-3 w-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function StatusIncidents() {
  const [monthOffset, setMonthOffset] = React.useState(0);

  const currentDate = new Date();
  currentDate.setMonth(currentDate.getMonth() - monthOffset);
  const monthLabel = `${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

  const grouped = groupByDate(PAST_INCIDENTS);

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950" data-testid="status-page">
      <style>{KF}</style>

      {/* Header */}
      <header className="border-b border-secondary-200 dark:border-secondary-800 bg-white/80 dark:bg-secondary-900/80 backdrop-blur-md">
        <div className="mx-auto max-w-3xl px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Lightning weight="duotone" className="h-7 w-7 text-primary-600 dark:text-primary-400" />
            <h1 className="text-xl font-semibold text-secondary-900 dark:text-secondary-100">Incident History</h1>
          </div>
          <button
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium",
              "bg-error-50 dark:bg-error-950/40 text-error-700 dark:text-error-300",
              "border border-error-200 dark:border-error-800",
              "hover:bg-error-100 dark:hover:bg-error-900/50 transition-all duration-300",
              "active:scale-[0.98]"
            )}
            style={{ transitionTimingFunction: SPRING }}
          >
            <Flag weight="bold" className="h-4 w-4" />
            Report an Issue
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 space-y-8">
        {/* Active Incidents */}
        {ACTIVE_INCIDENTS.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-error-500" style={{ animation: "pulse 2s ease-in-out infinite" }} />
              <h2 className="text-sm font-medium text-error-600 dark:text-error-400 uppercase tracking-wider">Active Incidents</h2>
            </div>
            {ACTIVE_INCIDENTS.map((inc, idx) => (
              <IncidentCard key={inc.id} incident={inc} index={idx} isActive />
            ))}
          </section>
        )}

        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">Past Incidents</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMonthOffset(monthOffset + 1)}
              className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors active:scale-[0.98]"
              style={{ transitionTimingFunction: SPRING }}
            >
              <CaretLeft className="h-4 w-4 text-secondary-500 dark:text-secondary-400" />
            </button>
            <div className="flex items-center gap-1.5 min-w-[140px] justify-center">
              <CalendarBlank className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
              <span className="text-sm font-medium text-secondary-700 dark:text-secondary-200">{monthLabel}</span>
            </div>
            <button
              onClick={() => setMonthOffset(Math.max(0, monthOffset - 1))}
              disabled={monthOffset === 0}
              className={cn(
                "p-1.5 rounded-lg transition-colors active:scale-[0.98]",
                monthOffset === 0
                  ? "text-secondary-300 dark:text-secondary-700 cursor-not-allowed"
                  : "hover:bg-secondary-100 dark:hover:bg-secondary-800 text-secondary-500 dark:text-secondary-400"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              <CaretRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Grouped Past Incidents */}
        {grouped.length > 0 ? (
          <div className="space-y-6">
            {grouped.map(([date, incidents]) => (
              <div key={date} className="space-y-2">
                <p className="text-xs font-medium text-secondary-400 dark:text-secondary-500 pl-1">{formatDate(incidents[0].createdAt)}</p>
                {incidents.map((inc, idx) => (
                  <IncidentCard key={inc.id} incident={inc} index={idx} isActive={false} />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div
            className="rounded-xl border border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-900/60 p-12 text-center"
            style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}
          >
            <ChatDots className="h-10 w-10 mx-auto mb-3 text-secondary-300 dark:text-secondary-600" />
            <p className="text-sm font-medium text-secondary-500 dark:text-secondary-400">No incidents reported this month</p>
            <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1">All systems were operational throughout {monthLabel}.</p>
          </div>
        )}
      </main>
    </div>
  );
}
