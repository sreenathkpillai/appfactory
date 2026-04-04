"use client";

import * as React from "react";
import {
  ShieldCheck,
  Pause,
  Play,
  FunnelSimple,
  MagnifyingGlass,
  CaretDown,
  CaretRight,
  Warning,
  XCircle,
  Info,
  Fire,
  User,
  Globe,
  Clock,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Severity = "info" | "warning" | "error" | "critical";

interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  actorInitials: string;
  action: string;
  resource: string;
  ip: string;
  severity: Severity;
  payload: Record<string, unknown>;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes slideInTop{0%{opacity:0;transform:translateY(-14px) scale(0.98)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes expandPayload{0%{opacity:0;max-height:0}100%{opacity:1;max-height:400px}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes dotPop{0%{transform:scale(0)}60%{transform:scale(1.3)}100%{transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Severity styling                                                   */
/* ------------------------------------------------------------------ */

const SEVERITY_STYLES: Record<
  Severity,
  { icon: typeof Info; bg: string; text: string; dot: string; border: string; label: string }
> = {
  info: {
    icon: Info,
    bg: "bg-primary-50 dark:bg-primary-900/40",
    text: "text-primary-600 dark:text-primary-400",
    dot: "bg-primary-400 dark:bg-primary-500",
    border: "border-primary-200/50 dark:border-primary-800/40",
    label: "Info",
  },
  warning: {
    icon: Warning,
    bg: "bg-warning-50 dark:bg-warning-900/40",
    text: "text-warning-600 dark:text-warning-400",
    dot: "bg-warning-400 dark:bg-warning-500",
    border: "border-warning-200/50 dark:border-warning-800/40",
    label: "Warning",
  },
  error: {
    icon: XCircle,
    bg: "bg-error-50 dark:bg-error-900/40",
    text: "text-error-600 dark:text-error-400",
    dot: "bg-error-400 dark:bg-error-500",
    border: "border-error-200/50 dark:border-error-800/40",
    label: "Error",
  },
  critical: {
    icon: Fire,
    bg: "bg-error-100 dark:bg-error-900/60",
    text: "text-error-700 dark:text-error-300",
    dot: "bg-error-600 dark:bg-error-400",
    border: "border-error-300/60 dark:border-error-700/50",
    label: "Critical",
  },
};

const ALL_SEVERITIES: Severity[] = ["info", "warning", "error", "critical"];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_EVENTS: AuditEvent[] = [
  { id: "e1", timestamp: "2026-04-04 14:32:08.412", actor: "Amara Chen", actorInitials: "AC", action: "deleted", resource: "api-key/prod-west-2", ip: "203.0.113.42", severity: "critical", payload: { reason: "Compromised credential rotation", keyPrefix: "key_live_9x..." } },
  { id: "e2", timestamp: "2026-04-04 14:31:55.201", actor: "CI Pipeline", actorInitials: "CI", action: "deployed", resource: "service/auth-gateway v3.2.1", ip: "10.0.4.18", severity: "info", payload: { commit: "a4f8c21", environment: "production" } },
  { id: "e3", timestamp: "2026-04-04 14:31:22.887", actor: "David Okafor", actorInitials: "DO", action: "updated", resource: "role/billing-admin", ip: "198.51.100.7", severity: "warning", payload: { addedPermissions: "invoices.write", approvedBy: "amara.chen@acme.io" } },
  { id: "e4", timestamp: "2026-04-04 14:30:48.105", actor: "System Monitor", actorInitials: "SM", action: "detected", resource: "rate-limit/api-v2", ip: "10.0.0.1", severity: "error", payload: { threshold: "1000 req/min", actual: "2847 req/min", blocked: true } },
  { id: "e5", timestamp: "2026-04-04 14:29:33.540", actor: "Steve Alston", actorInitials: "SA", action: "created", resource: "user/maya.patel@acme.io", ip: "172.16.0.55", severity: "info", payload: { role: "MEMBER", department: "Engineering" } },
  { id: "e6", timestamp: "2026-04-04 14:28:12.003", actor: "Amara Chen", actorInitials: "AC", action: "exported", resource: "report/q1-compliance", ip: "203.0.113.42", severity: "info", payload: { format: "CSV", rows: 14832 } },
  { id: "e7", timestamp: "2026-04-04 14:27:01.776", actor: "System Monitor", actorInitials: "SM", action: "flagged", resource: "login/unknown-device", ip: "10.0.0.1", severity: "warning", payload: { device: "Linux/Firefox 128", location: "Lagos, NG" } },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AuditStream() {
  const [streaming, setStreaming] = React.useState(true);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = React.useState<Severity | "all">("all");
  const [actorSearch, setActorSearch] = React.useState("");
  const [showFilters, setShowFilters] = React.useState(false);

  const filtered = DEMO_EVENTS.filter((e) => {
    if (severityFilter !== "all" && e.severity !== severityFilter) return false;
    if (actorSearch && !e.actor.toLowerCase().includes(actorSearch.toLowerCase())) return false;
    return true;
  });

  const eventsPerMin = Math.round(DEMO_EVENTS.length * 6);

  return (
    <div
      data-testid="audit-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div
          className="flex items-center justify-between mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-error-100 dark:bg-error-900/40 flex items-center justify-center">
              <ShieldCheck weight="duotone" className="w-5 h-5 text-error-600 dark:text-error-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                Audit Stream
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                Real-time security event feed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Events per minute */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary-100/60 dark:bg-primary-900/40">
              <span
                className={cn("w-1.5 h-1.5 rounded-full", streaming ? "bg-success-500" : "bg-primary-400")}
                style={streaming ? { animation: `pulse 2s ease-in-out infinite` } : undefined}
              />
              <span className="text-[10px] font-medium text-primary-500 dark:text-primary-400 font-mono tabular-nums">
                ~{eventsPerMin} evt/min
              </span>
            </div>

            {/* Stream toggle */}
            <button
              onClick={() => setStreaming(!streaming)}
              aria-label={streaming ? "Pause stream" : "Resume stream"}
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200",
                "active:scale-[0.98]",
                streaming
                  ? "bg-success-100 dark:bg-success-900/40 text-success-600 dark:text-success-400 hover:bg-success-200 dark:hover:bg-success-900/60"
                  : "bg-primary-100 dark:bg-primary-800/40 text-primary-500 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40"
              )}
            >
              {streaming ? <Pause weight="bold" className="w-3.5 h-3.5" /> : <Play weight="bold" className="w-3.5 h-3.5" />}
            </button>

            {/* Filter toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              aria-label="Toggle filters"
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 active:scale-[0.98]",
                showFilters
                  ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-600 dark:text-tertiary-400"
                  : "bg-primary-100 dark:bg-primary-800/40 text-primary-500 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40"
              )}
            >
              <FunnelSimple weight="bold" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        {showFilters && (
          <div
            className="mb-4 p-3 rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 flex flex-wrap items-center gap-3"
            style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}
          >
            {/* Severity dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-primary-400 dark:text-primary-500">
                Severity
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setSeverityFilter("all")}
                  className={cn(
                    "px-2 py-1 rounded-md text-[11px] font-medium transition-all duration-150 active:scale-[0.98]",
                    severityFilter === "all"
                      ? "bg-primary-200 dark:bg-primary-700 text-primary-800 dark:text-primary-200"
                      : "text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800/40"
                  )}
                >
                  All
                </button>
                {ALL_SEVERITIES.map((s) => {
                  const style = SEVERITY_STYLES[s];
                  return (
                    <button
                      key={s}
                      onClick={() => setSeverityFilter(s)}
                      className={cn(
                        "px-2 py-1 rounded-md text-[11px] font-medium transition-all duration-150 active:scale-[0.98]",
                        severityFilter === s
                          ? `${style.bg} ${style.text}`
                          : "text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800/40"
                      )}
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actor search */}
            <div className="relative flex-1 min-w-[160px]">
              <MagnifyingGlass className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
              <input
                type="text"
                placeholder="Search actor..."
                value={actorSearch}
                onChange={(e) => setActorSearch(e.target.value)}
                aria-label="Search by actor name"
                className="w-full pl-7 pr-3 py-1.5 rounded-lg text-xs bg-primary-50 dark:bg-primary-800/30 border border-primary-200/50 dark:border-primary-700/40 text-primary-800 dark:text-primary-200 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50 dark:focus-visible:ring-tertiary-500/50 transition-shadow duration-150"
              />
            </div>
          </div>
        )}

        {/* Event stream */}
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div
              className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/40 dark:border-primary-800/40 py-16 text-center"
              style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
            >
              <ShieldCheck weight="thin" className="w-12 h-12 text-primary-300 dark:text-primary-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-primary-500 dark:text-primary-400">No events match filters</p>
              <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">Adjust severity or search terms</p>
            </div>
          ) : (
            filtered.map((event, i) => {
              const sev = SEVERITY_STYLES[event.severity];
              const SevIcon = sev.icon;
              const isExpanded = expandedId === event.id;

              return (
                <div
                  key={event.id}
                  style={{ animation: `slideInTop 0.35s ${SPRING} ${i * 40}ms both` }}
                >
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : event.id)}
                    aria-label={`${event.action} ${event.resource} by ${event.actor}`}
                    aria-expanded={isExpanded}
                    className={cn(
                      "w-full text-left rounded-xl border transition-all duration-200 active:scale-[0.998]",
                      "bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm",
                      sev.border,
                      isExpanded ? "shadow-sm" : "hover:shadow-sm"
                    )}
                  >
                    <div className="flex items-center gap-3 px-4 py-3">
                      {/* Severity dot */}
                      <div className={cn("w-2 h-2 rounded-full flex-shrink-0", sev.dot)} />

                      {/* Timestamp */}
                      <span className="text-[11px] font-mono tabular-nums text-primary-500 dark:text-primary-400 flex-shrink-0 hidden sm:block">
                        {event.timestamp.split(" ")[1]}
                      </span>

                      {/* Actor avatar */}
                      <div className="w-7 h-7 rounded-full bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center flex-shrink-0">
                        <span className="text-[9px] font-bold text-tertiary-600 dark:text-tertiary-400">
                          {event.actorInitials}
                        </span>
                      </div>

                      {/* Action + resource */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-primary-700 dark:text-primary-300 truncate">
                          <span className="font-semibold text-primary-900 dark:text-primary-100">{event.actor}</span>
                          {" "}
                          <span className={cn("font-medium", sev.text)}>{event.action}</span>
                          {" "}
                          <span className="text-primary-600 dark:text-primary-400">{event.resource}</span>
                        </p>
                      </div>

                      {/* IP */}
                      <span className="text-[10px] font-mono tabular-nums text-primary-400 dark:text-primary-500 flex-shrink-0 hidden md:block">
                        {event.ip}
                      </span>

                      {/* Severity badge */}
                      <div className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider flex-shrink-0", sev.bg, sev.text)}>
                        {sev.label}
                      </div>

                      {/* Expand caret */}
                      <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                        {isExpanded ? (
                          <CaretDown weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                        ) : (
                          <CaretRight weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Expanded payload */}
                  {isExpanded && (
                    <div
                      className="mx-2 mb-1 mt-1 rounded-lg bg-primary-950/5 dark:bg-primary-800/20 backdrop-blur-sm border border-primary-200/30 dark:border-primary-700/30 overflow-hidden"
                      style={{ animation: `expandPayload 0.3s ${SPRING} both` }}
                    >
                      <div className="px-4 py-3 space-y-1.5">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock weight="duotone" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                          <span className="text-[10px] font-mono text-primary-500 dark:text-primary-400">{event.timestamp}</span>
                          <span className="text-primary-300 dark:text-primary-600">|</span>
                          <Globe weight="duotone" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                          <span className="text-[10px] font-mono text-primary-500 dark:text-primary-400">{event.ip}</span>
                          <span className="text-primary-300 dark:text-primary-600">|</span>
                          <User weight="duotone" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                          <span className="text-[10px] text-primary-500 dark:text-primary-400">{event.actor}</span>
                        </div>
                        <pre className="text-[11px] font-mono text-primary-700 dark:text-primary-300 leading-relaxed whitespace-pre-wrap">
                          {JSON.stringify(event.payload, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
