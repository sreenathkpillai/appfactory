"use client";

import * as React from "react";
import {
  ShieldCheck,
  FunnelSimple,
  ClockCounterClockwise,
  Plus,
  PencilSimple,
  Trash,
  Eye,
  Export,
  ArrowCounterClockwise,
  CaretDown,
  CaretRight,
  Circle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ActionType = "created" | "updated" | "deleted" | "accessed" | "exported";

interface FieldChange {
  field: string;
  from: string;
  to: string;
}

interface TimelineEntry {
  id: string;
  timestamp: string;
  date: string;
  actor: string;
  actorInitials: string;
  action: ActionType;
  description: string;
  changes: FieldChange[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes staggerIn{0%{opacity:0;transform:translateY(12px) scale(0.98)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes expandDiff{0%{opacity:0;max-height:0}100%{opacity:1;max-height:300px}}
@keyframes dotPop{0%{transform:scale(0)}60%{transform:scale(1.3)}100%{transform:scale(1)}}
@keyframes lineGrow{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}`;

/* ------------------------------------------------------------------ */
/*  Action styling                                                     */
/* ------------------------------------------------------------------ */

const ACTION_STYLES: Record<ActionType, { icon: typeof Plus; text: string; bg: string; dot: string; label: string }> = {
  created:  { icon: Plus,          text: "text-success-600 dark:text-success-400", bg: "bg-success-50 dark:bg-success-900/40", dot: "bg-success-400 dark:bg-success-500", label: "Created" },
  updated:  { icon: PencilSimple,  text: "text-primary-600 dark:text-primary-400", bg: "bg-primary-50 dark:bg-primary-900/40", dot: "bg-primary-400 dark:bg-primary-500", label: "Updated" },
  deleted:  { icon: Trash,         text: "text-error-600 dark:text-error-400",     bg: "bg-error-50 dark:bg-error-900/40",     dot: "bg-error-400 dark:bg-error-500",     label: "Deleted" },
  accessed: { icon: Eye,           text: "text-tertiary-600 dark:text-tertiary-400", bg: "bg-tertiary-50 dark:bg-tertiary-900/40", dot: "bg-tertiary-400 dark:bg-tertiary-500", label: "Accessed" },
  exported: { icon: Export,        text: "text-warning-600 dark:text-warning-400", bg: "bg-warning-50 dark:bg-warning-900/40", dot: "bg-warning-400 dark:bg-warning-500", label: "Exported" },
};

const ALL_ACTIONS: ActionType[] = ["created", "updated", "deleted", "accessed", "exported"];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const RESOURCE = {
  name: "api-key/prod-west-2",
  type: "API Key",
  status: "Revoked",
  totalEvents: 18,
};

const DEMO_ENTRIES: TimelineEntry[] = [
  { id: "t1", timestamp: "14:32:08", date: "2026-04-04", actor: "Amara Chen", actorInitials: "AC", action: "deleted", description: "Revoked API key due to compromised credential rotation", changes: [{ field: "state", from: "active", to: "revoked" }, { field: "scopes", from: "read, write, admin", to: "none" }] },
  { id: "t2", timestamp: "11:15:22", date: "2026-04-04", actor: "System Monitor", actorInitials: "SM", action: "accessed", description: "Automated health check accessed key metadata", changes: [] },
  { id: "t3", timestamp: "09:48:05", date: "2026-04-04", actor: "Steve Alston", actorInitials: "SA", action: "exported", description: "Exported key usage analytics for Q1 compliance report", changes: [] },
  { id: "t4", timestamp: "16:20:33", date: "2026-04-03", actor: "David Okafor", actorInitials: "DO", action: "updated", description: "Expanded key scopes to include admin access for migration", changes: [{ field: "scopes", from: "read, write", to: "read, write, admin" }, { field: "lastModifiedBy", from: "steve.alston", to: "david.okafor" }] },
  { id: "t5", timestamp: "14:05:11", date: "2026-04-03", actor: "Amara Chen", actorInitials: "AC", action: "updated", description: "Rotated key secret and updated expiration", changes: [{ field: "secretHash", from: "sk_...x7a2", to: "sk_...m4f9" }, { field: "expiresAt", from: "2026-06-01", to: "2026-09-01" }] },
  { id: "t6", timestamp: "10:30:00", date: "2026-04-03", actor: "CI Pipeline", actorInitials: "CI", action: "accessed", description: "Production deploy used key for auth-gateway handshake", changes: [] },
  { id: "t7", timestamp: "11:22:47", date: "2026-04-01", actor: "Steve Alston", actorInitials: "SA", action: "updated", description: "Added write scope for billing integration", changes: [{ field: "scopes", from: "read", to: "read, write" }, { field: "label", from: "prod-readonly", to: "prod-west-2" }] },
  { id: "t8", timestamp: "09:00:12", date: "2026-04-01", actor: "Steve Alston", actorInitials: "SA", action: "created", description: "Generated production API key for west region services", changes: [{ field: "state", from: "", to: "active" }, { field: "scopes", from: "", to: "read" }, { field: "environment", from: "", to: "production" }] },
];

/* ------------------------------------------------------------------ */
/*  Date grouping helpers                                              */
/* ------------------------------------------------------------------ */

function dateLabel(dateStr: string): string {
  const today = "2026-04-04";
  const yesterday = "2026-04-03";
  if (dateStr === today) return "Today";
  if (dateStr === yesterday) return "Yesterday";
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

function groupByDate(entries: TimelineEntry[]): [string, TimelineEntry[]][] {
  const map = new Map<string, TimelineEntry[]>();
  for (const entry of entries) {
    const group = map.get(entry.date) ?? [];
    group.push(entry);
    map.set(entry.date, group);
  }
  return Array.from(map.entries());
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AuditTimeline() {
  const [filter, setFilter] = React.useState<ActionType | "all">("all");
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [showFilters, setShowFilters] = React.useState(false);

  const filtered = DEMO_ENTRIES.filter((e) => filter === "all" || e.action === filter);
  const groups = groupByDate(filtered);

  return (
    <div
      data-testid="audit-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-2xl">
        {/* Resource header */}
        <div
          className="mb-8 rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 p-5"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
                <ShieldCheck weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                  {RESOURCE.name}
                </h1>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-primary-400 dark:text-primary-500">{RESOURCE.type}</span>
                  <span className="text-primary-300 dark:text-primary-600">|</span>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                    RESOURCE.status === "Revoked"
                      ? "bg-error-50 dark:bg-error-900/40 text-error-600 dark:text-error-400"
                      : "bg-success-50 dark:bg-success-900/40 text-success-600 dark:text-success-400"
                  )}>
                    {RESOURCE.status}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold tabular-nums text-primary-900 dark:text-primary-50">{RESOURCE.totalEvents}</p>
              <p className="text-[10px] text-primary-400 dark:text-primary-500">Total events</p>
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div
          className="flex items-center justify-between mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 60ms both` }}
        >
          <div className="flex items-center gap-2">
            <ClockCounterClockwise weight="duotone" className="w-4 h-4 text-primary-400 dark:text-primary-500" />
            <span className="text-sm font-medium text-primary-700 dark:text-primary-300">History</span>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            aria-label="Toggle action filter"
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 active:scale-[0.98]",
              showFilters
                ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-600 dark:text-tertiary-400"
                : "bg-primary-100 dark:bg-primary-800/40 text-primary-500 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40"
            )}
          >
            <FunnelSimple weight="bold" className="w-3.5 h-3.5" />
            Filter
          </button>
        </div>

        {showFilters && (
          <div
            className="mb-4 flex flex-wrap gap-1.5 p-2 rounded-xl bg-primary-100/60 dark:bg-primary-900/40"
            style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}
          >
            <button
              onClick={() => setFilter("all")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all duration-150 active:scale-[0.98]",
                filter === "all"
                  ? "bg-white dark:bg-primary-800 text-primary-800 dark:text-primary-200 shadow-sm"
                  : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
              )}
            >
              All
            </button>
            {ALL_ACTIONS.map((a) => {
              const style = ACTION_STYLES[a];
              return (
                <button
                  key={a}
                  onClick={() => setFilter(a)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all duration-150 active:scale-[0.98]",
                    filter === a
                      ? `bg-white dark:bg-primary-800 shadow-sm ${style.text}`
                      : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                  )}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Timeline */}
        {groups.length === 0 ? (
          <div
            className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/40 dark:border-primary-800/40 py-16 text-center"
            style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
          >
            <ClockCounterClockwise weight="thin" className="w-12 h-12 text-primary-300 dark:text-primary-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-primary-500 dark:text-primary-400">No events match filter</p>
          </div>
        ) : (
          <div className="space-y-6">
            {groups.map(([date, entries], gi) => (
              <div key={date} style={{ animation: `staggerIn 0.4s ${SPRING} ${gi * 80}ms both` }}>
                {/* Date header */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-semibold text-primary-500 dark:text-primary-400">{dateLabel(date)}</span>
                  <div className="flex-1 h-px bg-primary-200/50 dark:bg-primary-800/40" />
                  <span className="text-[10px] text-primary-400 dark:text-primary-500 tabular-nums">{entries.length} events</span>
                </div>

                {/* Entries */}
                <div className="relative ml-4">
                  {/* Connecting line */}
                  <div
                    className="absolute left-[7px] top-3 bottom-3 w-px bg-primary-200/60 dark:bg-primary-800/40"
                    style={{ transformOrigin: "top", animation: `lineGrow 0.6s ${SPRING} ${gi * 80 + 100}ms both` }}
                  />

                  <div className="space-y-3">
                    {entries.map((entry, ei) => {
                      const style = ACTION_STYLES[entry.action];
                      const Icon = style.icon;
                      const isExpanded = expandedId === entry.id;
                      const hasChanges = entry.changes.length > 0;

                      return (
                        <div
                          key={entry.id}
                          className="relative pl-8"
                          style={{ animation: `staggerIn 0.35s ${SPRING} ${gi * 80 + ei * 50 + 120}ms both` }}
                        >
                          {/* Timeline dot */}
                          <div
                            className={cn("absolute left-0 top-3 w-[15px] h-[15px] rounded-full border-2 border-white dark:border-primary-950 flex items-center justify-center", style.dot)}
                            style={{ animation: `dotPop 0.3s ${SPRING} ${gi * 80 + ei * 50 + 180}ms both` }}
                          >
                            <Circle weight="fill" className="w-1.5 h-1.5 text-white dark:text-primary-950" />
                          </div>

                          {/* Entry card */}
                          <div
                            className={cn(
                              "rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border transition-all duration-200",
                              isExpanded ? "border-primary-300/60 dark:border-primary-700/50 shadow-sm" : "border-primary-200/50 dark:border-primary-800/40 hover:shadow-sm"
                            )}
                          >
                            <button
                              onClick={() => hasChanges && setExpandedId(isExpanded ? null : entry.id)}
                              className={cn("w-full text-left px-4 py-3", hasChanges ? "cursor-pointer" : "cursor-default")}
                              aria-expanded={hasChanges ? isExpanded : undefined}
                              aria-label={`${entry.action} by ${entry.actor}: ${entry.description}`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5", style.bg)}>
                                  <Icon weight="duotone" className={cn("w-3.5 h-3.5", style.text)} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className={cn("text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded", style.bg, style.text)}>
                                      {style.label}
                                    </span>
                                    <span className="text-[10px] font-mono tabular-nums text-primary-400 dark:text-primary-500">{entry.timestamp}</span>
                                  </div>
                                  <p className="text-xs text-primary-700 dark:text-primary-300 leading-relaxed">
                                    {entry.description}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1.5">
                                    <div className="w-4 h-4 rounded-full bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center flex-shrink-0">
                                      <span className="text-[7px] font-bold text-tertiary-600 dark:text-tertiary-400">{entry.actorInitials}</span>
                                    </div>
                                    <span className="text-[10px] text-primary-500 dark:text-primary-400">{entry.actor}</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  {hasChanges && (
                                    <div className="w-5 h-5 rounded-md bg-primary-100 dark:bg-primary-800/40 flex items-center justify-center">
                                      {isExpanded ? (
                                        <CaretDown weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                                      ) : (
                                        <CaretRight weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </button>

                            {/* Expanded diff */}
                            {isExpanded && hasChanges && (
                              <div
                                className="border-t border-primary-200/30 dark:border-primary-700/30"
                                style={{ animation: `expandDiff 0.3s ${SPRING} both` }}
                              >
                                <div className="px-4 py-3 space-y-2">
                                  {entry.changes.map((change, ci) => (
                                    <div
                                      key={ci}
                                      className="flex items-baseline gap-3 text-xs"
                                    >
                                      <span className="text-[10px] font-mono font-semibold text-primary-500 dark:text-primary-400 min-w-[80px]">
                                        {change.field}
                                      </span>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        {change.from ? (
                                          <span className="font-mono text-[11px] text-error-600 dark:text-error-400 line-through opacity-60">
                                            {change.from}
                                          </span>
                                        ) : (
                                          <span className="text-[10px] text-primary-400 dark:text-primary-500 italic">empty</span>
                                        )}
                                        <span className="text-primary-300 dark:text-primary-600">&rarr;</span>
                                        <span className="font-mono text-[11px] text-success-600 dark:text-success-400 font-medium bg-success-50/50 dark:bg-success-900/20 px-1 rounded">
                                          {change.to}
                                        </span>
                                      </div>
                                    </div>
                                  ))}

                                  {/* Restore button */}
                                  <div className="pt-2 mt-1 border-t border-primary-100/50 dark:border-primary-800/30">
                                    <button
                                      aria-label={`Restore to state before this ${entry.action}`}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-medium bg-primary-100 dark:bg-primary-800/40 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40 transition-all duration-150 active:scale-[0.98]"
                                    >
                                      <ArrowCounterClockwise weight="bold" className="w-3 h-3" />
                                      Restore to this point
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
