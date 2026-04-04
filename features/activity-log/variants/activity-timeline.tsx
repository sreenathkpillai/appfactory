"use client";

import * as React from "react";
import {
  Plus,
  PencilSimple,
  Trash,
  ChatCircle,
  Rocket,
  ClockCounterClockwise,
  ArrowDown,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type EventType = "created" | "updated" | "deleted" | "commented" | "deployed";

interface ActivityEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  user: string;
  userInitials: string;
  time: string;
  group: "today" | "yesterday" | "older";
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{0%{opacity:0;transform:translateX(-20px)}100%{opacity:1;transform:translateX(0)}}
@keyframes fadeInRight{0%{opacity:0;transform:translateX(20px)}100%{opacity:1;transform:translateX(0)}}
@keyframes scalePop{0%{opacity:0;transform:scale(0.6)}100%{opacity:1;transform:scale(1)}}
@keyframes growDown{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}`;

/* ------------------------------------------------------------------ */
/*  Event type styling                                                 */
/* ------------------------------------------------------------------ */

const EVENT_STYLES: Record<EventType, { icon: typeof Plus; bg: string; text: string; ring: string; label: string }> = {
  created:   { icon: Plus,          bg: "bg-secondary-100 dark:bg-secondary-900/40", text: "text-secondary-600 dark:text-secondary-400", ring: "ring-secondary-300 dark:ring-secondary-700", label: "Created" },
  updated:   { icon: PencilSimple,  bg: "bg-primary-100 dark:bg-primary-800/60",     text: "text-primary-600 dark:text-primary-400",     ring: "ring-primary-300 dark:ring-primary-700",     label: "Updated" },
  deleted:   { icon: Trash,         bg: "bg-warning-100 dark:bg-warning-900/40",     text: "text-warning-600 dark:text-warning-400",     ring: "ring-warning-300 dark:ring-warning-700",     label: "Deleted" },
  commented: { icon: ChatCircle,    bg: "bg-tertiary-100 dark:bg-tertiary-900/40",   text: "text-tertiary-600 dark:text-tertiary-400",   ring: "ring-tertiary-300 dark:ring-tertiary-700",   label: "Commented" },
  deployed:  { icon: Rocket,        bg: "bg-accent-100 dark:bg-accent-900/40",       text: "text-accent-600 dark:text-accent-400",       ring: "ring-accent-300 dark:ring-accent-700",       label: "Deployed" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ALL_EVENTS: ActivityEvent[] = [
  { id: "1",  type: "deployed",  title: "Production deploy v2.8.0",      description: "Released dashboard performance improvements and new activity log feature.",                  user: "CI Pipeline",     userInitials: "CI", time: "8 min ago",   group: "today" },
  { id: "2",  type: "commented", title: "PR #214 review comment",        description: "Suggested refactoring the timeline component to use a render prop pattern.",                 user: "Amara Chen",      userInitials: "AC", time: "32 min ago",  group: "today" },
  { id: "3",  type: "created",   title: "New endpoint /api/v2/logs",     description: "Added paginated activity log API with cursor-based pagination and type filtering.",          user: "David Okafor",    userInitials: "DO", time: "1 hr ago",    group: "today" },
  { id: "4",  type: "updated",   title: "User permissions matrix",       description: "Updated RBAC roles to include activity-log:read and activity-log:export scopes.",            user: "Priya Sharma",    userInitials: "PS", time: "2 hr ago",    group: "today" },
  { id: "5",  type: "deleted",   title: "Deprecated /v1/events route",   description: "Removed legacy events endpoint. All consumers migrated to /v2/logs.",                       user: "Kai Nakamura",    userInitials: "KN", time: "3 hr ago",    group: "today" },
  { id: "6",  type: "created",   title: "Onboarding checklist",          description: "New user onboarding flow with 5-step progressive disclosure pattern.",                      user: "Sofia Reyes",     userInitials: "SR", time: "Yesterday",   group: "yesterday" },
  { id: "7",  type: "updated",   title: "Dashboard analytics query",     description: "Optimized the aggregation pipeline, reduced p95 latency from 800ms to 120ms.",              user: "Marcus Johnson",  userInitials: "MJ", time: "Yesterday",   group: "yesterday" },
  { id: "8",  type: "deployed",  title: "Staging deploy v2.7.3-rc1",     description: "Canary release for the new notification center redesign.",                                   user: "CI Pipeline",     userInitials: "CI", time: "Yesterday",   group: "yesterday" },
  { id: "9",  type: "commented", title: "Design review: settings page",  description: "Left feedback on the tabbed settings layout regarding keyboard navigation concerns.",        user: "Amara Chen",      userInitials: "AC", time: "Mar 28",      group: "older" },
  { id: "10", type: "deleted",   title: "Unused feature flags",          description: "Cleaned up 12 stale feature flags from the configuration table.",                            user: "Priya Sharma",    userInitials: "PS", time: "Mar 27",      group: "older" },
  { id: "11", type: "created",   title: "Team management page",          description: "New team directory with invite flow, role assignment, and member search.",                    user: "David Okafor",    userInitials: "DO", time: "Mar 26",      group: "older" },
  { id: "12", type: "updated",   title: "Prisma schema migration",       description: "Added ActivityLog model with polymorphic resource references and indexed timestamps.",       user: "Kai Nakamura",    userInitials: "KN", time: "Mar 25",      group: "older" },
];

const PAGE_SIZE = 6;

const GROUP_LABELS: Record<string, string> = {
  today: "Today",
  yesterday: "Yesterday",
  older: "March 28",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ActivityTimeline() {
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const visible = ALL_EVENTS.slice(0, visibleCount);
  const hasMore = visibleCount < ALL_EVENTS.length;

  const grouped = visible.reduce<Record<string, ActivityEvent[]>>((acc, e) => {
    (acc[e.group] ??= []).push(e);
    return acc;
  }, {});

  const loadMore = () => setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, ALL_EVENTS.length));

  let globalIndex = 0;

  return (
    <div
      data-testid="activity-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-3xl mb-10"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
            <ClockCounterClockwise weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
              Activity Log
            </h1>
            <p className="text-xs text-primary-500 dark:text-primary-400">
              {ALL_EVENTS.length} events tracked
            </p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="mx-auto max-w-3xl relative">
        {/* Center line */}
        <div
          className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-primary-200/60 dark:bg-primary-800/50 hidden md:block"
          style={{ animation: `growDown 0.6s ${SPRING} both`, transformOrigin: "top" }}
        />

        {(["today", "yesterday", "older"] as const).map((groupKey) => {
          const groupItems = grouped[groupKey];
          if (!groupItems || groupItems.length === 0) return null;

          return (
            <div key={groupKey} className="mb-8">
              {/* Date separator */}
              <div
                className="flex items-center justify-center mb-6"
                style={{ animation: `scalePop 0.4s ${SPRING} both` }}
              >
                <span className="px-4 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/60 border border-primary-200/60 dark:border-primary-800/50 text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400">
                  {GROUP_LABELS[groupKey]}
                </span>
              </div>

              {/* Events */}
              {groupItems.map((event) => {
                const idx = globalIndex++;
                const isLeft = idx % 2 === 0;
                const s = EVENT_STYLES[event.type];
                const Icon = s.icon;
                const delay = 80 + idx * 60;

                return (
                  <div
                    key={event.id}
                    className="relative flex items-start mb-6 md:mb-8"
                  >
                    {/* Mobile: single column */}
                    <div className="md:hidden flex gap-3 w-full">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-9 h-9 rounded-full ${s.bg} ring-2 ${s.ring} flex items-center justify-center flex-shrink-0`}
                          style={{ animation: `scalePop 0.4s ${SPRING} ${delay}ms both` }}
                        >
                          <Icon weight="duotone" className={`w-4 h-4 ${s.text}`} />
                        </div>
                        <div className="w-px flex-1 bg-primary-200/40 dark:bg-primary-800/40 mt-2" />
                      </div>
                      <div
                        className="flex-1 pb-4"
                        style={{ animation: `fadeInRight 0.5s ${SPRING} ${delay + 40}ms both` }}
                      >
                        <div className="rounded-xl bg-white/70 dark:bg-primary-900/40 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`w-6 h-6 rounded-full ${s.bg} flex items-center justify-center`}>
                              <span className={`text-[9px] font-bold ${s.text}`}>{event.userInitials}</span>
                            </div>
                            <span className="text-xs font-medium text-primary-700 dark:text-primary-300">{event.user}</span>
                            <span className="text-[10px] text-primary-400 dark:text-primary-500 ml-auto">{event.time}</span>
                          </div>
                          <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-50 mb-1">{event.title}</h3>
                          <p className="text-xs text-primary-600 dark:text-primary-400 leading-relaxed">{event.description}</p>
                        </div>
                      </div>
                    </div>

                    {/* Desktop: alternating sides */}
                    <div className="hidden md:grid md:grid-cols-[1fr_40px_1fr] md:gap-4 w-full items-start">
                      {/* Left content */}
                      <div className={isLeft ? "" : "order-3"}>
                        {isLeft && (
                          <div
                            className="rounded-xl bg-white/70 dark:bg-primary-900/40 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 p-4"
                            style={{ animation: `fadeInLeft 0.5s ${SPRING} ${delay + 40}ms both` }}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`w-6 h-6 rounded-full ${s.bg} flex items-center justify-center`}>
                                <span className={`text-[9px] font-bold ${s.text}`}>{event.userInitials}</span>
                              </div>
                              <span className="text-xs font-medium text-primary-700 dark:text-primary-300">{event.user}</span>
                              <span className="text-[10px] text-primary-400 dark:text-primary-500 ml-auto">{event.time}</span>
                            </div>
                            <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-50 mb-1">{event.title}</h3>
                            <p className="text-xs text-primary-600 dark:text-primary-400 leading-relaxed">{event.description}</p>
                          </div>
                        )}
                      </div>

                      {/* Center dot */}
                      <div className="flex justify-center order-2">
                        <div
                          className={`w-10 h-10 rounded-full ${s.bg} ring-2 ${s.ring} ring-offset-2 ring-offset-primary-50 dark:ring-offset-primary-950 flex items-center justify-center`}
                          style={{ animation: `scalePop 0.4s ${SPRING} ${delay}ms both` }}
                        >
                          <Icon weight="duotone" className={`w-4.5 h-4.5 ${s.text}`} />
                        </div>
                      </div>

                      {/* Right content */}
                      <div className={isLeft ? "order-3" : ""}>
                        {!isLeft && (
                          <div
                            className="rounded-xl bg-white/70 dark:bg-primary-900/40 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 p-4"
                            style={{ animation: `fadeInRight 0.5s ${SPRING} ${delay + 40}ms both` }}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`w-6 h-6 rounded-full ${s.bg} flex items-center justify-center`}>
                                <span className={`text-[9px] font-bold ${s.text}`}>{event.userInitials}</span>
                              </div>
                              <span className="text-xs font-medium text-primary-700 dark:text-primary-300">{event.user}</span>
                              <span className="text-[10px] text-primary-400 dark:text-primary-500 ml-auto">{event.time}</span>
                            </div>
                            <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-50 mb-1">{event.title}</h3>
                            <p className="text-xs text-primary-600 dark:text-primary-400 leading-relaxed">{event.description}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* Load more */}
        {hasMore && (
          <div
            className="text-center mt-4"
            style={{ animation: `fadeInUp 0.4s ${SPRING} 300ms both` }}
          >
            <button
              onClick={loadMore}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-tertiary-500/10 text-tertiary-700 dark:text-tertiary-300 text-sm font-medium hover:bg-tertiary-500/20 transition-colors duration-200"
            >
              <ArrowDown weight="bold" className="w-4 h-4" />
              Load more
              <span className="text-xs opacity-60 tabular-nums">({ALL_EVENTS.length - visibleCount} remaining)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
