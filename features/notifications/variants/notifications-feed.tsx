"use client";

import * as React from "react";
import {
  Bell,
  BellRinging,
  CheckCircle,
  Warning,
  Info,
  Trash,
  Eye,
  ChatCircle,
  ShieldCheck,
  At,
  ArrowDown,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type NotificationType = "mention" | "system" | "alert" | "comment" | "security";

interface Notification {
  id: string;
  type: NotificationType;
  actor: string;
  actorInitials: string;
  action: string;
  target: string;
  time: string;
  read: boolean;
  group: "today" | "yesterday" | "week";
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideInLeft{0%{opacity:0;transform:translateX(-8px)}100%{opacity:1;transform:translateX(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
@keyframes bellRing{0%,100%{transform:rotate(0deg)}15%{transform:rotate(14deg)}30%{transform:rotate(-14deg)}45%{transform:rotate(10deg)}60%{transform:rotate(-6deg)}75%{transform:rotate(2deg)}}`;

/* ------------------------------------------------------------------ */
/*  Notification styling map                                           */
/* ------------------------------------------------------------------ */

const TYPE_STYLES: Record<NotificationType, { icon: typeof Bell; bg: string; text: string; border: string }> = {
  mention:  { icon: At,          bg: "bg-accent-100 dark:bg-accent-900/40",       text: "text-accent-600 dark:text-accent-400",       border: "border-l-accent-500" },
  system:   { icon: Info,        bg: "bg-primary-100 dark:bg-primary-800/60",     text: "text-primary-600 dark:text-primary-400",     border: "border-l-primary-500" },
  alert:    { icon: Warning,     bg: "bg-warning-100 dark:bg-warning-900/40",     text: "text-warning-600 dark:text-warning-400",     border: "border-l-warning-500" },
  comment:  { icon: ChatCircle,  bg: "bg-secondary-100 dark:bg-secondary-900/40", text: "text-secondary-600 dark:text-secondary-400", border: "border-l-secondary-500" },
  security: { icon: ShieldCheck, bg: "bg-tertiary-100 dark:bg-tertiary-900/40",   text: "text-tertiary-600 dark:text-tertiary-400",   border: "border-l-tertiary-500" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ALL_NOTIFICATIONS: Notification[] = [
  { id: "1",  type: "mention",  actor: "Amara Chen",      actorInitials: "AC", action: "mentioned you in",     target: "Dashboard PR #142",            time: "5 min ago",  read: false, group: "today" },
  { id: "2",  type: "alert",    actor: "System Monitor",  actorInitials: "SM", action: "detected errors on",   target: "API /v2/users",                time: "12 min ago", read: false, group: "today" },
  { id: "3",  type: "comment",  actor: "David Okafor",    actorInitials: "DO", action: "commented on",         target: "Landing page redesign",        time: "34 min ago", read: false, group: "today" },
  { id: "4",  type: "security", actor: "Auth Service",    actorInitials: "AS", action: "new login from",       target: "Chrome on macOS, SF",          time: "1 hr ago",   read: false, group: "today" },
  { id: "5",  type: "system",   actor: "CI Pipeline",     actorInitials: "CI", action: "deployed",             target: "v2.4.1 to production",         time: "2 hr ago",   read: true,  group: "today" },
  { id: "6",  type: "mention",  actor: "Priya Sharma",    actorInitials: "PS", action: "mentioned you in",     target: "Notification spec",            time: "Yesterday",  read: true,  group: "yesterday" },
  { id: "7",  type: "comment",  actor: "Kai Nakamura",    actorInitials: "KN", action: "replied to",           target: "Color token discussion",       time: "Yesterday",  read: true,  group: "yesterday" },
  { id: "8",  type: "system",   actor: "Scheduler",       actorInitials: "SC", action: "completed",            target: "Weekly analytics report",      time: "Yesterday",  read: true,  group: "yesterday" },
  { id: "9",  type: "alert",    actor: "Uptime Monitor",  actorInitials: "UM", action: "resolved alert for",   target: "Database connection pool",     time: "Mon",        read: true,  group: "week" },
  { id: "10", type: "comment",  actor: "Sofia Reyes",     actorInitials: "SR", action: "approved",             target: "Feature PR #138",              time: "Mon",        read: true,  group: "week" },
  { id: "11", type: "mention",  actor: "Marcus Johnson",  actorInitials: "MJ", action: "tagged you in",        target: "Sprint planning notes",        time: "Sun",        read: true,  group: "week" },
  { id: "12", type: "security", actor: "Auth Service",    actorInitials: "AS", action: "password changed for",  target: "your account",                 time: "Sat",        read: true,  group: "week" },
];

const PAGE_SIZE = 6;

const GROUP_LABELS: Record<string, string> = {
  today: "Today",
  yesterday: "Yesterday",
  week: "This Week",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function NotificationsFeed() {
  const [items, setItems] = React.useState(ALL_NOTIFICATIONS);
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const unreadCount = items.filter((n) => !n.read).length;
  const visible = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  const grouped = visible.reduce<Record<string, Notification[]>>((acc, n) => {
    (acc[n.group] ??= []).push(n);
    return acc;
  }, {});

  const toggleRead = (id: string) => setItems((prev) => prev.map((n) => n.id === id ? { ...n, read: !n.read } : n));
  const dismiss = (id: string) => setItems((prev) => prev.filter((n) => n.id !== id));
  const loadMore = () => setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, items.length));

  return (
    <div
      data-testid="notifications-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-2xl mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
                <BellRinging weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" style={{ animation: unreadCount > 0 ? "bellRing 0.8s ease-in-out" : "none" }} />
              </div>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-tertiary-500 flex items-center justify-center text-[10px] font-bold text-white dark:text-primary-950">
                  {unreadCount}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                Notifications
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {unreadCount > 0 ? `${unreadCount} new updates` : "You\u2019re all caught up"}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-tertiary-100 dark:bg-tertiary-900/40 text-xs font-medium text-tertiary-700 dark:text-tertiary-300 tabular-nums">
            {items.length} total
          </span>
        </div>
      </div>

      {/* Feed */}
      <div className="mx-auto max-w-2xl">
        {(["today", "yesterday", "week"] as const).map((groupKey) => {
          const groupItems = grouped[groupKey];
          if (!groupItems || groupItems.length === 0) return null;

          return (
            <div key={groupKey} className="mb-6">
              {/* Date group header */}
              <div
                className="flex items-center gap-3 mb-3"
                style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">
                  {GROUP_LABELS[groupKey]}
                </span>
                <div className="flex-1 h-px bg-primary-200/60 dark:bg-primary-800/60" />
              </div>

              {/* Items */}
              <div className="space-y-2">
                {groupItems.map((n, i) => {
                  const s = TYPE_STYLES[n.type];
                  const Icon = s.icon;
                  const isHovered = hoveredId === n.id;

                  return (
                    <div
                      key={n.id}
                      onMouseEnter={() => setHoveredId(n.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className={`relative rounded-xl border-l-[3px] transition-all duration-200 [transition-timing-function:${SPRING}] ${
                        n.read
                          ? "border-l-transparent bg-primary-50/30 dark:bg-primary-900/15 border border-l-[3px] border-primary-200/30 dark:border-primary-800/30"
                          : `${s.border} bg-white/80 dark:bg-primary-900/50 border border-l-[3px] border-primary-200/60 dark:border-primary-800/60 backdrop-blur-sm`
                      } ${isHovered ? "bg-primary-100/60 dark:bg-primary-800/30" : ""}`}
                      style={{ animation: `slideInLeft 0.4s ${SPRING} ${80 + i * 50}ms both` }}
                    >
                      <div className="flex items-center gap-3 p-4">
                        {/* Avatar */}
                        <div className={`flex-shrink-0 w-9 h-9 rounded-full ${s.bg} flex items-center justify-center`}>
                          <span className={`text-[11px] font-bold ${s.text}`}>{n.actorInitials}</span>
                        </div>

                        {/* Action text */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-primary-700 dark:text-primary-200">
                            <span className={`font-semibold ${n.read ? "text-primary-600 dark:text-primary-300" : "text-primary-900 dark:text-primary-50"}`}>
                              {n.actor}
                            </span>
                            {" "}{n.action}{" "}
                            <span className="font-medium text-primary-800 dark:text-primary-100">{n.target}</span>
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Icon weight="duotone" className={`w-3 h-3 ${s.text}`} />
                            <span className="text-[10px] text-primary-400 dark:text-primary-500">{n.time}</span>
                          </div>
                        </div>

                        {/* Quick actions (visible on hover) */}
                        <div className={`flex-shrink-0 flex items-center gap-1 transition-opacity duration-150 ${isHovered ? "opacity-100" : "opacity-0"}`}>
                          <button
                            onClick={() => toggleRead(n.id)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800/40 hover:text-tertiary-600 dark:hover:text-tertiary-400 transition-colors duration-150"
                            title={n.read ? "Mark unread" : "Mark read"}
                          >
                            {n.read ? <Eye weight="bold" className="w-3.5 h-3.5" /> : <CheckCircle weight="bold" className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => dismiss(n.id)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800/40 hover:text-warning-600 dark:hover:text-warning-400 transition-colors duration-150"
                            title="Dismiss"
                          >
                            <Trash weight="bold" className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Load more */}
        {hasMore && (
          <div
            className="text-center mt-6"
            style={{ animation: `fadeInUp 0.4s ${SPRING} 300ms both` }}
          >
            <button
              onClick={loadMore}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-tertiary-500/10 text-tertiary-700 dark:text-tertiary-300 text-sm font-medium hover:bg-tertiary-500/20 transition-colors duration-200"
            >
              <ArrowDown weight="bold" className="w-4 h-4" />
              Load more
              <span className="text-xs opacity-60 tabular-nums">({items.length - visibleCount} remaining)</span>
            </button>
          </div>
        )}

        {/* Empty state */}
        {items.length === 0 && (
          <div
            className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/40 dark:border-primary-800/40 py-16 text-center"
            style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
          >
            <Bell weight="thin" className="w-12 h-12 text-primary-300 dark:text-primary-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-primary-500 dark:text-primary-400">No notifications yet</p>
            <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">Activity will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
