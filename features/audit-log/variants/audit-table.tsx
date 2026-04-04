"use client";

import * as React from "react";
import {
  ShieldCheck,
  MagnifyingGlass,
  Export,
  CaretUp,
  CaretDown,
  CaretRight,
  CaretLeft,
  CheckCircle,
  XCircle,
  Clock,
  ArrowsDownUp,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type SortField = "timestamp" | "actor" | "action" | "resource" | "ip" | "status";
type SortDir = "asc" | "desc";
type Status = "success" | "failure" | "pending";

interface AuditRow {
  id: string;
  timestamp: string;
  actor: string;
  actorInitials: string;
  action: string;
  resource: string;
  ip: string;
  status: Status;
  before: Record<string, string> | null;
  after: Record<string, string> | null;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideInRow{0%{opacity:0;transform:translateX(-6px)}100%{opacity:1;transform:translateX(0)}}
@keyframes expandRow{0%{opacity:0;max-height:0}100%{opacity:1;max-height:300px}}`;

/* ------------------------------------------------------------------ */
/*  Status styling                                                     */
/* ------------------------------------------------------------------ */

const STATUS_STYLES: Record<Status, { icon: typeof CheckCircle; text: string; bg: string; label: string }> = {
  success: { icon: CheckCircle, text: "text-success-600 dark:text-success-400", bg: "bg-success-50 dark:bg-success-900/40", label: "Success" },
  failure: { icon: XCircle, text: "text-error-600 dark:text-error-400", bg: "bg-error-50 dark:bg-error-900/40", label: "Failure" },
  pending: { icon: Clock, text: "text-warning-600 dark:text-warning-400", bg: "bg-warning-50 dark:bg-warning-900/40", label: "Pending" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_ROWS: AuditRow[] = [
  { id: "r1", timestamp: "2026-04-04 14:32:08", actor: "Amara Chen", actorInitials: "AC", action: "DELETE", resource: "api-key/prod-west-2", ip: "203.0.113.42", status: "success", before: { state: "active", scopes: "read,write,admin" }, after: { state: "revoked", scopes: "none" } },
  { id: "r2", timestamp: "2026-04-04 14:31:55", actor: "CI Pipeline", actorInitials: "CI", action: "DEPLOY", resource: "auth-gateway v3.2.1", ip: "10.0.4.18", status: "success", before: { version: "v3.2.0" }, after: { version: "v3.2.1" } },
  { id: "r3", timestamp: "2026-04-04 14:31:22", actor: "David Okafor", actorInitials: "DO", action: "UPDATE", resource: "role/billing-admin", ip: "198.51.100.7", status: "success", before: { permissions: "invoices.read" }, after: { permissions: "invoices.read, invoices.write" } },
  { id: "r4", timestamp: "2026-04-04 14:30:48", actor: "System Monitor", actorInitials: "SM", action: "ALERT", resource: "rate-limit/api-v2", ip: "10.0.0.1", status: "failure", before: { threshold: "1000 req/min" }, after: { actual: "2847 req/min" } },
  { id: "r5", timestamp: "2026-04-04 14:29:33", actor: "Steve Alston", actorInitials: "SA", action: "CREATE", resource: "user/maya.patel@acme.io", ip: "172.16.0.55", status: "success", before: null, after: { role: "MEMBER" } },
  { id: "r6", timestamp: "2026-04-04 14:28:12", actor: "Amara Chen", actorInitials: "AC", action: "EXPORT", resource: "report/q1-compliance", ip: "203.0.113.42", status: "success", before: null, after: { format: "CSV", rows: "14832" } },
  { id: "r7", timestamp: "2026-04-04 14:27:01", actor: "System Monitor", actorInitials: "SM", action: "FLAG", resource: "login/unknown-device", ip: "10.0.0.1", status: "pending", before: { mfaStatus: "unverified" }, after: { device: "Linux/Firefox 128" } },
  { id: "r8", timestamp: "2026-04-04 14:25:44", actor: "CI Pipeline", actorInitials: "CI", action: "BUILD", resource: "frontend/main@a4f8c21", ip: "10.0.4.18", status: "failure", before: { status: "building" }, after: { status: "failed", error: "OOM" } },
];

const PAGE_SIZES = [25, 50, 100] as const;

/* ------------------------------------------------------------------ */
/*  Columns                                                            */
/* ------------------------------------------------------------------ */

const COLUMNS: { key: SortField; label: string; hideOnMobile?: boolean }[] = [
  { key: "timestamp", label: "Timestamp" },
  { key: "actor", label: "Actor" },
  { key: "action", label: "Action" },
  { key: "resource", label: "Resource" },
  { key: "ip", label: "IP Address", hideOnMobile: true },
  { key: "status", label: "Status" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AuditTable() {
  const [search, setSearch] = React.useState("");
  const [sortField, setSortField] = React.useState<SortField>("timestamp");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState<number>(25);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const filtered = DEMO_ROWS.filter((row) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      row.timestamp.toLowerCase().includes(q) ||
      row.actor.toLowerCase().includes(q) ||
      row.action.toLowerCase().includes(q) ||
      row.resource.toLowerCase().includes(q) ||
      row.ip.includes(q) ||
      row.status.includes(q)
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    const cmp = String(aVal).localeCompare(String(bVal));
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const exportData = (format: "csv" | "json") => {
    const data = format === "json"
      ? JSON.stringify(filtered, null, 2)
      : [
          COLUMNS.map((c) => c.label).join(","),
          ...filtered.map((r) => [r.timestamp, r.actor, r.action, r.resource, r.ip, r.status].join(",")),
        ].join("\n");
    const blob = new Blob([data], { type: format === "json" ? "application/json" : "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-log.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      data-testid="audit-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div
          className="flex items-center justify-between mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <ShieldCheck weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                Audit Log
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {filtered.length} events found
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => exportData("csv")}
              aria-label="Export as CSV"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-100 dark:bg-primary-800/40 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40 transition-all duration-150 active:scale-[0.98]"
            >
              <Export weight="bold" className="w-3.5 h-3.5" />
              CSV
            </button>
            <button
              onClick={() => exportData("json")}
              aria-label="Export as JSON"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-100 dark:bg-primary-800/40 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40 transition-all duration-150 active:scale-[0.98]"
            >
              <Export weight="bold" className="w-3.5 h-3.5" />
              JSON
            </button>
          </div>
        </div>

        {/* Search */}
        <div
          className="mb-4"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 60ms both` }}
        >
          <div className="relative">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400 dark:text-primary-500" />
            <input
              type="text"
              placeholder="Search across all fields..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              aria-label="Search audit log"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 text-primary-800 dark:text-primary-200 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50 dark:focus-visible:ring-tertiary-500/50 transition-shadow duration-150"
            />
          </div>
        </div>

        {/* Table */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 120ms both` }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-primary-200/50 dark:border-primary-800/40">
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      className={cn(
                        "px-4 py-3 text-[10px] uppercase tracking-wider font-semibold text-primary-500 dark:text-primary-400 cursor-pointer select-none hover:text-primary-700 dark:hover:text-primary-300 transition-colors duration-150",
                        col.hideOnMobile && "hidden md:table-cell"
                      )}
                    >
                      <button
                        onClick={() => handleSort(col.key)}
                        className="inline-flex items-center gap-1"
                        aria-label={`Sort by ${col.label}`}
                      >
                        {col.label}
                        {sortField === col.key ? (
                          sortDir === "asc" ? (
                            <CaretUp weight="bold" className="w-3 h-3" />
                          ) : (
                            <CaretDown weight="bold" className="w-3 h-3" />
                          )
                        ) : (
                          <ArrowsDownUp weight="regular" className="w-3 h-3 opacity-30" />
                        )}
                      </button>
                    </th>
                  ))}
                  <th className="px-4 py-3 w-8" />
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={COLUMNS.length + 1} className="px-4 py-12 text-center">
                      <MagnifyingGlass weight="thin" className="w-10 h-10 text-primary-300 dark:text-primary-600 mx-auto mb-2" />
                      <p className="text-sm text-primary-500 dark:text-primary-400">No results found</p>
                    </td>
                  </tr>
                ) : (
                  paginated.map((row, i) => {
                    const st = STATUS_STYLES[row.status];
                    const StIcon = st.icon;
                    const isExpanded = expandedId === row.id;

                    return (
                      <React.Fragment key={row.id}>
                        <tr
                          onClick={() => setExpandedId(isExpanded ? null : row.id)}
                          className={cn(
                            "border-b border-primary-100/50 dark:border-primary-800/30 cursor-pointer transition-colors duration-150",
                            i % 2 === 1 ? "bg-primary-25/30 dark:bg-primary-900/15" : "",
                            "hover:bg-primary-50/80 dark:hover:bg-primary-800/20"
                          )}
                          style={{ animation: `slideInRow 0.3s ${SPRING} ${i * 30}ms both` }}
                          aria-label={`${row.action} ${row.resource} by ${row.actor}`}
                        >
                          <td className="px-4 py-3 text-xs font-mono tabular-nums text-primary-600 dark:text-primary-400 whitespace-nowrap">
                            {row.timestamp}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center flex-shrink-0">
                                <span className="text-[8px] font-bold text-tertiary-600 dark:text-tertiary-400">{row.actorInitials}</span>
                              </div>
                              <span className="text-xs font-medium text-primary-800 dark:text-primary-200">{row.actor}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-primary-100 dark:bg-primary-800/40 text-primary-700 dark:text-primary-300">
                              {row.action}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-primary-700 dark:text-primary-300 max-w-[200px] truncate">
                            {row.resource}
                          </td>
                          <td className="px-4 py-3 text-[11px] font-mono tabular-nums text-primary-500 dark:text-primary-400 hidden md:table-cell">
                            {row.ip}
                          </td>
                          <td className="px-4 py-3">
                            <div className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded", st.bg)}>
                              <StIcon weight="bold" className={cn("w-3 h-3", st.text)} />
                              <span className={cn("text-[10px] font-semibold", st.text)}>{st.label}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {isExpanded ? (
                              <CaretDown weight="bold" className="w-3 h-3 text-primary-400" />
                            ) : (
                              <CaretRight weight="bold" className="w-3 h-3 text-primary-400" />
                            )}
                          </td>
                        </tr>

                        {/* Expanded diff view */}
                        {isExpanded && (
                          <tr>
                            <td colSpan={COLUMNS.length + 1} className="px-0 py-0">
                              <div
                                className="mx-4 my-2 rounded-lg bg-primary-950/5 dark:bg-primary-800/20 backdrop-blur-sm border border-primary-200/30 dark:border-primary-700/30 overflow-hidden"
                                style={{ animation: `expandRow 0.3s ${SPRING} both` }}
                              >
                                <div className="grid grid-cols-2 gap-0 divide-x divide-primary-200/30 dark:divide-primary-700/30">
                                  {/* Before */}
                                  <div className="p-3">
                                    <p className="text-[10px] uppercase tracking-wider font-semibold text-error-500 dark:text-error-400 mb-2">Before</p>
                                    {row.before ? (
                                      Object.entries(row.before).map(([k, v]) => (
                                        <div key={k} className="flex items-baseline gap-2 mb-1">
                                          <span className="text-[10px] font-mono text-primary-400 dark:text-primary-500">{k}:</span>
                                          <span className="text-[11px] font-mono text-primary-600 dark:text-primary-400 line-through opacity-60">{v}</span>
                                        </div>
                                      ))
                                    ) : (
                                      <p className="text-[10px] text-primary-400 dark:text-primary-500 italic">No prior state</p>
                                    )}
                                  </div>

                                  {/* After */}
                                  <div className="p-3">
                                    <p className="text-[10px] uppercase tracking-wider font-semibold text-success-500 dark:text-success-400 mb-2">After</p>
                                    {row.after ? (
                                      Object.entries(row.after).map(([k, v]) => (
                                        <div key={k} className="flex items-baseline gap-2 mb-1">
                                          <span className="text-[10px] font-mono text-primary-400 dark:text-primary-500">{k}:</span>
                                          <span className="text-[11px] font-mono text-success-700 dark:text-success-300 font-medium">{v}</span>
                                        </div>
                                      ))
                                    ) : (
                                      <p className="text-[10px] text-primary-400 dark:text-primary-500 italic">No resulting state</p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-primary-200/50 dark:border-primary-800/40">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-primary-400 dark:text-primary-500">Rows per page</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
                aria-label="Rows per page"
                className="px-2 py-1 rounded-md text-[11px] bg-primary-50 dark:bg-primary-800/30 border border-primary-200/50 dark:border-primary-700/40 text-primary-700 dark:text-primary-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50"
              >
                {PAGE_SIZES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-primary-400 dark:text-primary-500 tabular-nums">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                aria-label="Previous page"
                className="w-7 h-7 rounded-md flex items-center justify-center bg-primary-100 dark:bg-primary-800/40 text-primary-500 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.98]"
              >
                <CaretLeft weight="bold" className="w-3 h-3" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                aria-label="Next page"
                className="w-7 h-7 rounded-md flex items-center justify-center bg-primary-100 dark:bg-primary-800/40 text-primary-500 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.98]"
              >
                <CaretRight weight="bold" className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
