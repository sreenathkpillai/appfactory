"use client";

import * as React from "react";
import {
  ClockCounterClockwise,
  CaretDown,
  CaretRight,
  Plus,
  PencilSimple,
  Trash,
  ChatCircle,
  Rocket,
  User,
  Users,
  GearSix,
  Circle,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ActionType = "created" | "updated" | "deleted" | "commented" | "deployed";
type FilterMode = "all" | "mine" | "system";

interface FeedEvent {
  id: string;
  action: ActionType;
  resource: string;
  relativeTime: string;
  isNew: boolean;
}

interface UserGroup {
  user: string;
  userInitials: string;
  isSystem: boolean;
  events: FeedEvent[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes staggerIn{0%{opacity:0;transform:translateY(12px) scale(0.98)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes expandDown{0%{opacity:0;max-height:0;padding-top:0;padding-bottom:0}100%{opacity:1;max-height:500px;padding-top:8px;padding-bottom:8px}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
@keyframes dotPop{0%{transform:scale(0)}60%{transform:scale(1.3)}100%{transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Action type styling                                                */
/* ------------------------------------------------------------------ */

const ACTION_STYLES: Record<ActionType, { icon: typeof Plus; text: string; verb: string }> = {
  created:   { icon: Plus,         text: "text-secondary-600 dark:text-secondary-400", verb: "created" },
  updated:   { icon: PencilSimple, text: "text-primary-600 dark:text-primary-400",     verb: "updated" },
  deleted:   { icon: Trash,        text: "text-warning-600 dark:text-warning-400",     verb: "deleted" },
  commented: { icon: ChatCircle,   text: "text-tertiary-600 dark:text-tertiary-400",   verb: "commented on" },
  deployed:  { icon: Rocket,       text: "text-accent-600 dark:text-accent-400",       verb: "deployed" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const CURRENT_USER = "Steve Alston";

const USER_GROUPS: UserGroup[] = [
  { user: "Steve Alston", userInitials: "SA", isSystem: false, events: [
    { id: "1", action: "updated",   resource: "Activity Log feature spec",    relativeTime: "12 min ago",  isNew: true },
    { id: "2", action: "created",   resource: "activity-timeline variant",    relativeTime: "28 min ago",  isNew: true },
    { id: "3", action: "commented", resource: "PR #214 — assembler refactor", relativeTime: "1 hr ago",    isNew: false },
  ]},
  { user: "Amara Chen", userInitials: "AC", isSystem: false, events: [
    { id: "4", action: "deployed",  resource: "production v2.8.0",            relativeTime: "45 min ago",  isNew: true },
    { id: "5", action: "commented", resource: "PR #214 — assembler refactor", relativeTime: "2 hr ago",    isNew: false },
  ]},
  { user: "CI Pipeline", userInitials: "CI", isSystem: true, events: [
    { id: "6", action: "deployed",  resource: "staging v2.8.0-rc2",           relativeTime: "1 hr ago",    isNew: true },
    { id: "7", action: "deployed",  resource: "staging v2.8.0-rc1",           relativeTime: "3 hr ago",    isNew: false },
  ]},
  { user: "David Okafor", userInitials: "DO", isSystem: false, events: [
    { id: "8",  action: "created",  resource: "api/v2/activity-logs endpoint", relativeTime: "2 hr ago",   isNew: false },
    { id: "9",  action: "updated",  resource: "Prisma schema — ActivityLog",   relativeTime: "3 hr ago",   isNew: false },
    { id: "10", action: "deleted",  resource: "deprecated /v1/events route",   relativeTime: "4 hr ago",   isNew: false },
  ]},
  { user: "System Monitor", userInitials: "SM", isSystem: true, events: [
    { id: "11", action: "created",  resource: "health check report",           relativeTime: "6 hr ago",   isNew: false },
    { id: "12", action: "updated",  resource: "uptime status — all green",     relativeTime: "8 hr ago",   isNew: false },
  ]},
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ActivityFeed() {
  const [filter, setFilter] = React.useState<FilterMode>("all");
  const [expandedUsers, setExpandedUsers] = React.useState<Set<string>>(new Set());

  const newCount = USER_GROUPS.flatMap((g) => g.events).filter((e) => e.isNew).length;

  const filteredGroups = USER_GROUPS.filter((group) => {
    if (filter === "mine") return group.user === CURRENT_USER;
    if (filter === "system") return group.isSystem;
    return true;
  });

  const toggleGroup = (user: string) => {
    setExpandedUsers((prev) => {
      const next = new Set(prev);
      if (next.has(user)) next.delete(user);
      else next.add(user);
      return next;
    });
  };

  const FILTER_OPTIONS: { key: FilterMode; label: string; icon: typeof Users }[] = [
    { key: "all",    label: "All",         icon: Users },
    { key: "mine",   label: "My Activity", icon: User },
    { key: "system", label: "System",      icon: GearSix },
  ];

  return (
    <div
      data-testid="activity-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
                <ClockCounterClockwise weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
              </div>
              {newCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-secondary-500 flex items-center justify-center text-[10px] font-bold text-white dark:text-primary-950" style={{ animation: `dotPop 0.4s ${SPRING} 300ms both` }}>{newCount}</span>}
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">Activity</h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">{newCount > 0 ? `${newCount} new since your last visit` : "You\u2019re all caught up"}</p>
            </div>
          </div>
        </div>

        {/* Quick filters */}
        <div
          className="flex items-center gap-1.5 mb-6 p-1 rounded-xl bg-primary-100/60 dark:bg-primary-900/40 w-fit"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
        >
          {FILTER_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isActive = filter === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setFilter(opt.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-white dark:bg-primary-800 text-tertiary-700 dark:text-tertiary-300 shadow-sm"
                    : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                }`}
              >
                <Icon weight={isActive ? "duotone" : "regular"} className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Feed groups */}
        <div className="space-y-3">
          {filteredGroups.length === 0 ? (
            <div
              className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/40 dark:border-primary-800/40 py-16 text-center"
              style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
            >
              <ClockCounterClockwise weight="thin" className="w-12 h-12 text-primary-300 dark:text-primary-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-primary-500 dark:text-primary-400">No activity to show</p>
              <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">Try a different filter</p>
            </div>
          ) : (
            filteredGroups.map((group, gi) => {
              const isExpanded = expandedUsers.has(group.user);
              const hasMultiple = group.events.length > 1;
              const groupNewCount = group.events.filter((e) => e.isNew).length;
              const displayEvents = hasMultiple && !isExpanded ? [group.events[0]] : group.events;

              return (
                <div
                  key={group.user}
                  className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden"
                  style={{ animation: `staggerIn 0.4s ${SPRING} ${100 + gi * 60}ms both` }}
                >
                  <button
                    onClick={() => hasMultiple && toggleGroup(group.user)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-150 ${hasMultiple ? "hover:bg-primary-50/50 dark:hover:bg-primary-800/15 cursor-pointer" : "cursor-default"}`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${group.isSystem ? "bg-accent-100 dark:bg-accent-900/40" : "bg-tertiary-100 dark:bg-tertiary-900/40"}`}>
                      <span className={`text-[11px] font-bold ${group.isSystem ? "text-accent-600 dark:text-accent-400" : "text-tertiary-600 dark:text-tertiary-400"}`}>{group.userInitials}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-primary-900 dark:text-primary-50 truncate">{group.user === CURRENT_USER ? "You" : group.user}</span>
                        {groupNewCount > 0 && <Circle weight="fill" className="w-2 h-2 text-secondary-500 flex-shrink-0" style={{ animation: `dotPop 0.3s ${SPRING} ${200 + gi * 60}ms both` }} />}
                      </div>
                      <p className="text-xs text-primary-500 dark:text-primary-400">{hasMultiple ? `made ${group.events.length} changes` : `${ACTION_STYLES[group.events[0].action].verb} ${group.events[0].resource}`}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] text-primary-400 dark:text-primary-500">{group.events[0].relativeTime}</span>
                      {hasMultiple && (
                        <div className="w-5 h-5 rounded-md bg-primary-100 dark:bg-primary-800/40 flex items-center justify-center">
                          {isExpanded ? <CaretDown weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" /> : <CaretRight weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />}
                        </div>
                      )}
                    </div>
                  </button>

                  {/* Expanded event list */}
                  {(isExpanded || !hasMultiple) && (
                    <div
                      className={hasMultiple ? "border-t border-primary-100/60 dark:border-primary-800/30" : ""}
                      style={hasMultiple ? { animation: `expandDown 0.3s ${SPRING} both` } : undefined}
                    >
                      {displayEvents.map((event, ei) => {
                        const s = ACTION_STYLES[event.action];
                        const Icon = s.icon;
                        return (
                          <div key={event.id} className={`flex items-center gap-3 px-4 py-2.5 ${ei < displayEvents.length - 1 ? "border-b border-primary-50/80 dark:border-primary-800/20" : ""}`} style={hasMultiple ? { animation: `staggerIn 0.3s ${SPRING} ${ei * 40}ms both` } : undefined}>
                            <div className="w-6 h-6 rounded-md bg-primary-50 dark:bg-primary-800/30 flex items-center justify-center flex-shrink-0">
                              <Icon weight="duotone" className={`w-3.5 h-3.5 ${s.text}`} />
                            </div>
                            <p className="flex-1 text-xs text-primary-600 dark:text-primary-300 min-w-0">
                              <span className={`font-medium ${s.text}`}>{s.verb}</span>{" "}
                              <span className="text-primary-800 dark:text-primary-200 font-medium">{event.resource}</span>
                            </p>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              {event.isNew && <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-secondary-100 dark:bg-secondary-900/40 text-secondary-600 dark:text-secondary-400">New</span>}
                              <span className="text-[10px] text-primary-400 dark:text-primary-500 tabular-nums">{event.relativeTime}</span>
                            </div>
                          </div>
                        );
                      })}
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
