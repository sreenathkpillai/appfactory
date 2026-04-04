"use client";

import * as React from "react";
import {
  ClockCounterClockwise,
  FunnelSimple,
  Export,
  CaretDown,
  CaretRight,
  Plus,
  PencilSimple,
  Trash,
  ChatCircle,
  Rocket,
  MagnifyingGlass,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ActionType = "created" | "updated" | "deleted" | "commented" | "deployed";

interface LogEntry {
  id: string;
  timestamp: string;
  isoTime: string;
  user: string;
  userInitials: string;
  action: ActionType;
  resource: string;
  details: Record<string, string>;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInDown{0%{opacity:0;transform:translateY(-8px);max-height:0}100%{opacity:1;transform:translateY(0);max-height:200px}}
@keyframes slideInRow{0%{opacity:0;transform:translateX(-6px)}100%{opacity:1;transform:translateX(0)}}`;

/* ------------------------------------------------------------------ */
/*  Action type styling                                                */
/* ------------------------------------------------------------------ */

const ACTION_STYLES: Record<ActionType, { icon: typeof Plus; bg: string; text: string; label: string }> = {
  created:   { icon: Plus,         bg: "bg-secondary-100 dark:bg-secondary-900/40", text: "text-secondary-700 dark:text-secondary-300", label: "Created" },
  updated:   { icon: PencilSimple, bg: "bg-primary-100 dark:bg-primary-800/60",     text: "text-primary-700 dark:text-primary-300",     label: "Updated" },
  deleted:   { icon: Trash,        bg: "bg-warning-100 dark:bg-warning-900/40",     text: "text-warning-700 dark:text-warning-300",     label: "Deleted" },
  commented: { icon: ChatCircle,   bg: "bg-tertiary-100 dark:bg-tertiary-900/40",   text: "text-tertiary-700 dark:text-tertiary-300",   label: "Commented" },
  deployed:  { icon: Rocket,       bg: "bg-accent-100 dark:bg-accent-900/40",       text: "text-accent-700 dark:text-accent-300",       label: "Deployed" },
};

const ALL_ACTIONS: ActionType[] = ["created", "updated", "deleted", "commented", "deployed"];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const LOG_ENTRIES: LogEntry[] = [
  { id: "1", timestamp: "2026-04-04 09:12:34", isoTime: "09:12:34", user: "Amara Chen",    userInitials: "AC", action: "deployed",  resource: "production/v2.8.0",     details: { commit: "a1b2c3d", branch: "main", duration: "2m 14s", status: "success" } },
  { id: "2", timestamp: "2026-04-04 08:47:11", isoTime: "08:47:11", user: "David Okafor",  userInitials: "DO", action: "created",   resource: "api/v2/activity-logs",  details: { method: "GET", auth: "bearer", pagination: "cursor" } },
  { id: "3", timestamp: "2026-04-04 08:22:05", isoTime: "08:22:05", user: "Priya Sharma",  userInitials: "PS", action: "updated",   resource: "schema/User",           details: { field: "role", from: "string", to: "enum(ADMIN,MEMBER,VIEWER)" } },
  { id: "4", timestamp: "2026-04-04 07:55:43", isoTime: "07:55:43", user: "Kai Nakamura",  userInitials: "KN", action: "deleted",   resource: "flags/legacy-dashboard", details: { flag: "LEGACY_DASHBOARD_V1", scope: "global", age: "127 days" } },
  { id: "5", timestamp: "2026-04-04 07:31:18", isoTime: "07:31:18", user: "Sofia Reyes",   userInitials: "SR", action: "commented", resource: "PR #214",               details: { file: "src/compose/assembler.ts", line: "142", type: "suggestion" } },
  { id: "6", timestamp: "2026-04-03 18:10:02", isoTime: "18:10:02", user: "Marcus Johnson", userInitials: "MJ", action: "updated",  resource: "config/auth",           details: { provider: "credentials", change: "session.maxAge", to: "72h" } },
  { id: "7", timestamp: "2026-04-03 16:44:29", isoTime: "16:44:29", user: "Amara Chen",    userInitials: "AC", action: "created",   resource: "page/onboarding",       details: { steps: "5", pattern: "progressive-disclosure", route: "/onboarding" } },
  { id: "8", timestamp: "2026-04-03 14:22:17", isoTime: "14:22:17", user: "David Okafor",  userInitials: "DO", action: "deployed",  resource: "staging/v2.7.3-rc1",    details: { commit: "f4e5d6c", branch: "feat/notifications", status: "success" } },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ActivityTable() {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [filterAction, setFilterAction] = React.useState<ActionType | "all">("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [showFilters, setShowFilters] = React.useState(false);

  const filtered = LOG_ENTRIES.filter((entry) => {
    if (filterAction !== "all" && entry.action !== filterAction) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        entry.user.toLowerCase().includes(q) ||
        entry.resource.toLowerCase().includes(q) ||
        entry.action.includes(q)
      );
    }
    return true;
  });

  const handleExport = () => {
    const csv = ["Timestamp,User,Action,Resource", ...filtered.map((e) => `"${e.timestamp}","${e.user}","${e.action}","${e.resource}"`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "activity-log.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      data-testid="activity-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <ClockCounterClockwise weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">Activity Log</h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">{filtered.length} of {LOG_ENTRIES.length} entries</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-200 ${
                showFilters
                  ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300"
                  : "bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 hover:bg-primary-200/60 dark:hover:bg-primary-800/40"
              }`}
            >
              <FunnelSimple weight="bold" className="w-3.5 h-3.5" />
              Filters
            </button>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 text-xs font-medium hover:bg-primary-200/60 dark:hover:bg-primary-800/40 transition-colors duration-200"
            >
              <Export weight="bold" className="w-3.5 h-3.5" />
              Export
            </button>
          </div>
        </div>

        {/* Filters bar */}
        {showFilters && (
          <div className="mb-4 rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 p-4 flex flex-wrap items-center gap-3" style={{ animation: `fadeInDown 0.3s ${SPRING} both` }}>
            <div className="relative flex-1 min-w-[200px]">
              <MagnifyingGlass weight="bold" className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
              <input type="text" placeholder="Search user, resource..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-3 py-2 rounded-lg bg-primary-50 dark:bg-primary-900/60 border border-primary-200/50 dark:border-primary-800/40 text-sm text-primary-800 dark:text-primary-200 placeholder-primary-400 dark:placeholder-primary-500 focus:outline-none focus:ring-1 focus:ring-tertiary-400 dark:focus:ring-tertiary-600" />
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={() => setFilterAction("all")} className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 ${filterAction === "all" ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300" : "text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800/40"}`}
              >
                All
              </button>
              {ALL_ACTIONS.map((action) => {
                const s = ACTION_STYLES[action];
                return (
                  <button
                    key={action}
                    onClick={() => setFilterAction(action)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 ${
                      filterAction === action
                        ? `${s.bg} ${s.text}`
                        : "text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800/40"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Table */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 100ms both` }}
        >
          {/* Table header */}
          <div className="grid grid-cols-[140px_1fr_100px_1fr_40px] gap-4 px-4 py-3 border-b border-primary-200/40 dark:border-primary-800/40 bg-primary-50/50 dark:bg-primary-950/30">
            {["Timestamp", "User", "Action", "Resource"].map((h) => (
              <span key={h} className="text-[10px] font-bold uppercase tracking-wider text-primary-400 dark:text-primary-500">{h}</span>
            ))}
            <span />
          </div>

          {/* Table rows */}
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <MagnifyingGlass weight="thin" className="w-10 h-10 text-primary-300 dark:text-primary-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-primary-500 dark:text-primary-400">No matching entries</p>
              <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            filtered.map((entry, i) => {
              const s = ACTION_STYLES[entry.action];
              const Icon = s.icon;
              const isExpanded = expandedId === entry.id;

              return (
                <div key={entry.id}>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className={`w-full grid grid-cols-[140px_1fr_100px_1fr_40px] gap-4 px-4 py-3 text-left transition-colors duration-150 hover:bg-primary-50/60 dark:hover:bg-primary-800/20 ${
                      isExpanded ? "bg-primary-50/40 dark:bg-primary-800/15" : ""
                    } ${i < filtered.length - 1 && !isExpanded ? "border-b border-primary-100/60 dark:border-primary-800/30" : ""}`}
                    style={{ animation: `slideInRow 0.3s ${SPRING} ${60 + i * 30}ms both` }}
                  >
                    <span className="text-xs font-mono text-primary-500 dark:text-primary-400 tabular-nums leading-relaxed">{entry.isoTime}</span>
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full ${s.bg} flex items-center justify-center flex-shrink-0`}>
                        <span className={`text-[9px] font-bold ${s.text}`}>{entry.userInitials}</span>
                      </div>
                      <span className="text-sm text-primary-800 dark:text-primary-200 truncate">{entry.user}</span>
                    </div>
                    <div>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${s.bg} ${s.text}`}>
                        <Icon weight="bold" className="w-3 h-3" />{s.label}
                      </span>
                    </div>
                    <span className="text-sm font-mono text-primary-700 dark:text-primary-300 truncate">{entry.resource}</span>
                    <div className="flex items-center justify-center">
                      {isExpanded ? <CaretDown weight="bold" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" /> : <CaretRight weight="bold" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />}
                    </div>
                  </button>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div className="px-4 pb-4 border-b border-primary-100/60 dark:border-primary-800/30" style={{ animation: `fadeInDown 0.25s ${SPRING} both` }}>
                      <div className="ml-[156px] rounded-lg bg-primary-50/80 dark:bg-primary-950/50 border border-primary-200/40 dark:border-primary-800/30 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-primary-400 dark:text-primary-500 mb-2">Details</p>
                        <div className="font-mono text-xs space-y-1">
                          {Object.entries(entry.details).map(([key, value]) => (
                            <div key={key} className="flex gap-2">
                              <span className="text-tertiary-600 dark:text-tertiary-400 flex-shrink-0">{key}:</span>
                              <span className="text-primary-700 dark:text-primary-300">{value}</span>
                            </div>
                          ))}
                        </div>
                        <p className="text-[10px] text-primary-400 dark:text-primary-500 mt-3 font-mono">{entry.timestamp}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer count */}
        <div className="mt-4 text-center" style={{ animation: `fadeInUp 0.4s ${SPRING} 200ms both` }}>
          <span className="text-xs text-primary-400 dark:text-primary-500">Showing {filtered.length} of {LOG_ENTRIES.length} log entries</span>
        </div>
      </div>
    </div>
  );
}
