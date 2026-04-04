"use client";

import * as React from "react";
import {
  ArrowClockwise,
  CaretDown,
  CaretUp,
  Funnel,
  Timer,
  CheckCircle,
  XCircle,
  CaretLeft,
  CaretRight,
  Clock,
  ArrowsClockwise,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DeliveryLog {
  id: string;
  timestamp: string;
  event: string;
  endpoint: string;
  statusCode: number;
  duration: number;
  requestHeaders: Record<string, string>;
  requestBody: string;
  responseHeaders: Record<string, string>;
  responseBody: string;
}

type StatusFilter = "all" | "success" | "failed";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 40;
const PAGE_SIZE = 8;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ENDPOINTS = [
  "https://api.acme.com/webhooks/inbound",
  "https://hooks.slack.com/services/T00/B00/XXX",
  "https://example.org/api/v2/webhook-receiver",
];

const EVENTS = [
  "user.created",
  "user.updated",
  "payment.completed",
  "payment.failed",
  "content.published",
  "system.alert",
];

function generateLogs(): DeliveryLog[] {
  const logs: DeliveryLog[] = [];
  const statuses = [200, 200, 200, 200, 201, 400, 500, 502, 504, 200];
  for (let i = 0; i < 42; i++) {
    const code = statuses[i % statuses.length];
    const dur = code >= 500 ? 2400 + Math.floor(Math.random() * 3000) : 80 + Math.floor(Math.random() * 400);
    logs.push({
      id: `dl_${i}`,
      timestamp: `2026-04-0${3 - Math.floor(i / 14)} ${String(23 - (i % 24)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      event: EVENTS[i % EVENTS.length],
      endpoint: ENDPOINTS[i % ENDPOINTS.length],
      statusCode: code,
      duration: dur,
      requestHeaders: { "Content-Type": "application/json", "X-Webhook-Signature": "sha256=abc123..." },
      requestBody: JSON.stringify({ event: EVENTS[i % EVENTS.length], data: { id: `obj_${i}`, ts: Date.now() } }, null, 2),
      responseHeaders: { "Content-Type": "application/json", "X-Request-Id": `req_${Math.random().toString(36).slice(2, 10)}` },
      responseBody: code < 300 ? JSON.stringify({ received: true }) : JSON.stringify({ error: "Internal server error" }),
    });
  }
  return logs;
}

const ALL_LOGS = generateLogs();

/* ------------------------------------------------------------------ */
/*  Status code helpers                                                */
/* ------------------------------------------------------------------ */

function statusCodeColor(code: number) {
  if (code >= 200 && code < 300) return "text-success-700 dark:text-success-300 bg-success-100 dark:bg-success-900/30";
  if (code >= 400 && code < 500) return "text-warning-700 dark:text-warning-300 bg-warning-100 dark:bg-warning-900/30";
  return "text-error-700 dark:text-error-300 bg-error-100 dark:bg-error-900/30";
}

function durationColor(ms: number) {
  if (ms < 200) return "text-success-600 dark:text-success-400";
  if (ms < 1000) return "text-warning-600 dark:text-warning-400";
  return "text-error-600 dark:text-error-400";
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function WebhooksLogs() {
  const [logs, setLogs] = React.useState<DeliveryLog[]>(ALL_LOGS);
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(0);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [endpointFilter, setEndpointFilter] = React.useState<string>("all");
  const [eventFilter, setEventFilter] = React.useState<string>("all");
  const [autoRefresh, setAutoRefresh] = React.useState(false);
  const [countdown, setCountdown] = React.useState(30);
  const [showFilters, setShowFilters] = React.useState(false);
  const [retrying, setRetrying] = React.useState<string | null>(null);

  /* Auto-refresh countdown */
  React.useEffect(() => {
    if (!autoRefresh) { setCountdown(30); return; }
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { setLogs([...ALL_LOGS]); return 30; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  /* Filtering */
  const filtered = React.useMemo(() => {
    return logs.filter((log) => {
      if (statusFilter === "success" && log.statusCode >= 400) return false;
      if (statusFilter === "failed" && log.statusCode < 400) return false;
      if (endpointFilter !== "all" && log.endpoint !== endpointFilter) return false;
      if (eventFilter !== "all" && log.event !== eventFilter) return false;
      return true;
    });
  }, [logs, statusFilter, endpointFilter, eventFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleRetry = (id: string) => {
    setRetrying(id);
    setTimeout(() => {
      setLogs((prev) =>
        prev.map((l) => (l.id === id ? { ...l, statusCode: 200, duration: 120, responseBody: JSON.stringify({ received: true }) } : l))
      );
      setRetrying(null);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10" data-testid="webhooks-logs-page">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/50">
              <Clock size={24} weight="duotone" className="text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-secondary-900 dark:text-secondary-50">Delivery Logs</h1>
              <p className="text-sm text-secondary-500 dark:text-secondary-400">
                {filtered.length} deliver{filtered.length !== 1 ? "ies" : "y"} total
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Auto-refresh toggle */}
            <button
              type="button"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                autoRefresh
                  ? "bg-success-100 dark:bg-success-900/40 text-success-700 dark:text-success-300"
                  : "bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400 hover:bg-secondary-200 dark:hover:bg-secondary-700"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              <ArrowsClockwise size={14} className={cn(autoRefresh && "animate-spin")} style={autoRefresh ? { animationDuration: "3s" } : undefined} />
              {autoRefresh ? `Refresh in ${countdown}s` : "Auto-refresh"}
            </button>
            {/* Filter toggle */}
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                showFilters
                  ? "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300"
                  : "bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400 hover:bg-secondary-200 dark:hover:bg-secondary-700"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              <Funnel size={14} />
              Filters
            </button>
          </div>
        </div>

        {/* Filters bar */}
        {showFilters && (
          <div
            className={cn(
              "mb-4 flex flex-wrap items-center gap-3 p-4 rounded-xl",
              "bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-800",
              "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50"
            )}
            style={{ animation: `slideDown 0.25s ${SPRING} both` }}
          >
            {/* Status filter */}
            <div className="flex gap-1 p-1 rounded-lg bg-secondary-100 dark:bg-secondary-800">
              {(["all", "success", "failed"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setStatusFilter(s); setPage(0); }}
                  className={cn(
                    "px-3 py-1 rounded-md text-xs font-medium transition-all duration-150 capitalize",
                    statusFilter === s
                      ? "bg-white dark:bg-secondary-700 text-secondary-900 dark:text-secondary-50 shadow-sm"
                      : "text-secondary-500 dark:text-secondary-400"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  {s}
                </button>
              ))}
            </div>
            {/* Endpoint filter */}
            <select
              value={endpointFilter}
              onChange={(e) => { setEndpointFilter(e.target.value); setPage(0); }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-mono",
                "bg-secondary-50 dark:bg-secondary-800",
                "border border-secondary-200 dark:border-secondary-700",
                "text-secondary-700 dark:text-secondary-300",
                "focus:outline-none focus:ring-2 focus:ring-primary-500"
              )}
              aria-label="Filter by endpoint"
            >
              <option value="all">All endpoints</option>
              {ENDPOINTS.map((ep) => (
                <option key={ep} value={ep}>{ep.length > 40 ? `${ep.slice(0, 40)}...` : ep}</option>
              ))}
            </select>
            {/* Event filter */}
            <select
              value={eventFilter}
              onChange={(e) => { setEventFilter(e.target.value); setPage(0); }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-mono",
                "bg-secondary-50 dark:bg-secondary-800",
                "border border-secondary-200 dark:border-secondary-700",
                "text-secondary-700 dark:text-secondary-300",
                "focus:outline-none focus:ring-2 focus:ring-primary-500"
              )}
              aria-label="Filter by event"
            >
              <option value="all">All events</option>
              {EVENTS.map((ev) => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>
        )}

        {/* Table */}
        <div
          className={cn(
            "rounded-xl border border-secondary-200 dark:border-secondary-800",
            "bg-white dark:bg-secondary-900",
            "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50",
            "overflow-hidden"
          )}
        >
          <table className="w-full" role="table" aria-label="Webhook delivery logs">
            <thead>
              <tr className="border-b border-secondary-200 dark:border-secondary-800">
                {["Timestamp", "Event", "Endpoint", "Status", "Duration", ""].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500 dark:text-secondary-400"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((log, i) => (
                <React.Fragment key={log.id}>
                  <tr
                    className={cn(
                      "border-b border-secondary-100 dark:border-secondary-800/50",
                      "transition-colors duration-150 cursor-pointer",
                      "hover:bg-secondary-50 dark:hover:bg-secondary-800/30",
                      expanded === log.id && "bg-secondary-50 dark:bg-secondary-800/20"
                    )}
                    style={{ animation: `tableRowIn 0.35s ${SPRING} ${i * STAGGER_MS}ms both` }}
                    onClick={() => setExpanded((prev) => (prev === log.id ? null : log.id))}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setExpanded((prev) => (prev === log.id ? null : log.id)); }}
                    aria-expanded={expanded === log.id}
                  >
                    <td className="px-4 py-3 text-xs font-mono text-secondary-600 dark:text-secondary-400">
                      {log.timestamp}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-secondary-800 dark:text-secondary-200">{log.event}</span>
                    </td>
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs text-secondary-500 dark:text-secondary-400 truncate block max-w-[200px]">
                        {log.endpoint.length > 35 ? `${log.endpoint.slice(0, 35)}...` : log.endpoint}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("font-mono text-xs font-medium px-2 py-0.5 rounded", statusCodeColor(log.statusCode))}>
                        {log.statusCode}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("font-mono text-xs font-medium", durationColor(log.duration))}>
                        {log.duration}ms
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-secondary-400 dark:text-secondary-500">
                        {expanded === log.id ? <CaretUp size={14} /> : <CaretDown size={14} />}
                      </span>
                    </td>
                  </tr>

                  {/* Expanded detail */}
                  {expanded === log.id && (
                    <tr style={{ animation: `slideDown 0.2s ${SPRING} both` }}>
                      <td colSpan={6} className="px-4 py-4 bg-secondary-25 dark:bg-secondary-800/10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Request */}
                          <div>
                            <h4 className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2 uppercase tracking-wider">Request</h4>
                            <div className="rounded-lg bg-secondary-100 dark:bg-secondary-800 p-3 space-y-2">
                              <div>
                                <span className="block text-[10px] uppercase text-secondary-400 dark:text-secondary-500 mb-1">Headers</span>
                                <pre className="font-mono text-xs text-secondary-700 dark:text-secondary-300 whitespace-pre-wrap">
                                  {Object.entries(log.requestHeaders).map(([k, v]) => `${k}: ${v}`).join("\n")}
                                </pre>
                              </div>
                              <div>
                                <span className="block text-[10px] uppercase text-secondary-400 dark:text-secondary-500 mb-1">Body</span>
                                <pre className="font-mono text-xs text-secondary-700 dark:text-secondary-300 whitespace-pre-wrap">{log.requestBody}</pre>
                              </div>
                            </div>
                          </div>
                          {/* Response */}
                          <div>
                            <h4 className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2 uppercase tracking-wider">Response</h4>
                            <div className="rounded-lg bg-secondary-100 dark:bg-secondary-800 p-3 space-y-2">
                              <div>
                                <span className="block text-[10px] uppercase text-secondary-400 dark:text-secondary-500 mb-1">Headers</span>
                                <pre className="font-mono text-xs text-secondary-700 dark:text-secondary-300 whitespace-pre-wrap">
                                  {Object.entries(log.responseHeaders).map(([k, v]) => `${k}: ${v}`).join("\n")}
                                </pre>
                              </div>
                              <div>
                                <span className="block text-[10px] uppercase text-secondary-400 dark:text-secondary-500 mb-1">Body</span>
                                <pre className="font-mono text-xs text-secondary-700 dark:text-secondary-300 whitespace-pre-wrap">{log.responseBody}</pre>
                              </div>
                            </div>
                          </div>
                        </div>
                        {/* Retry button for failed */}
                        {log.statusCode >= 400 && (
                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleRetry(log.id); }}
                              disabled={retrying === log.id}
                              className={cn(
                                "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium",
                                "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300",
                                "hover:bg-primary-200 dark:hover:bg-primary-900/60",
                                "transition-all duration-150 active:scale-[0.98]",
                                "disabled:opacity-50"
                              )}
                              style={{ transitionTimingFunction: SPRING }}
                            >
                              <ArrowClockwise size={14} className={cn(retrying === log.id && "animate-spin")} />
                              {retrying === log.id ? "Retrying..." : "Retry Delivery"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}

              {paginated.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-secondary-400 dark:text-secondary-500">
                    No deliveries match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-secondary-500 dark:text-secondary-400">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className={cn(
                "p-1.5 rounded-lg transition-all duration-150",
                "text-secondary-500 dark:text-secondary-400",
                "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                "disabled:opacity-30 disabled:cursor-not-allowed"
              )}
              aria-label="Previous page"
            >
              <CaretLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i)}
                className={cn(
                  "w-8 h-8 rounded-lg text-xs font-medium transition-all duration-150",
                  page === i
                    ? "bg-primary-600 dark:bg-primary-500 text-white shadow-sm shadow-primary-600/20"
                    : "text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className={cn(
                "p-1.5 rounded-lg transition-all duration-150",
                "text-secondary-500 dark:text-secondary-400",
                "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                "disabled:opacity-30 disabled:cursor-not-allowed"
              )}
              aria-label="Next page"
            >
              <CaretRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes tableRowIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default WebhooksLogs;
