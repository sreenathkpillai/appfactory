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
  Funnel,
  ChatCircle,
  ShieldCheck,
  At,
  CaretRight,
  Checks,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type NotificationType = "mention" | "system" | "alert" | "comment" | "security";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  preview: string;
  body: string;
  time: string;
  user: string;
  read: boolean;
}

type FilterValue = "all" | "unread" | "mentions" | "system";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes bellSwing{0%,100%{transform:rotate(0deg)}25%{transform:rotate(12deg)}75%{transform:rotate(-12deg)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Notification styling map                                           */
/* ------------------------------------------------------------------ */

const TYPE_STYLES: Record<NotificationType, { icon: typeof Bell; bg: string; text: string; dot: string; label: string }> = {
  mention:  { icon: At,          bg: "bg-accent-100 dark:bg-accent-900/40",       text: "text-accent-600 dark:text-accent-400",       dot: "bg-accent-500",     label: "Mention" },
  system:   { icon: Info,        bg: "bg-primary-100 dark:bg-primary-800/60",     text: "text-primary-600 dark:text-primary-400",     dot: "bg-primary-500",    label: "System" },
  alert:    { icon: Warning,     bg: "bg-warning-100 dark:bg-warning-900/40",     text: "text-warning-600 dark:text-warning-400",     dot: "bg-warning-500",    label: "Alert" },
  comment:  { icon: ChatCircle,  bg: "bg-secondary-100 dark:bg-secondary-900/40", text: "text-secondary-600 dark:text-secondary-400", dot: "bg-secondary-500",  label: "Comment" },
  security: { icon: ShieldCheck, bg: "bg-tertiary-100 dark:bg-tertiary-900/40",   text: "text-tertiary-600 dark:text-tertiary-400",   dot: "bg-tertiary-500",   label: "Security" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const NOTIFICATIONS: Notification[] = [
  { id: "1", type: "mention",  title: "Amara Chen mentioned you",         preview: "Hey, can you review the dashboard PR?",              body: "Hey, can you review the dashboard PR? I've updated the chart component and added the new filter logic we discussed. Let me know if the animations feel right.", time: "2 min ago",  user: "AC", read: false },
  { id: "2", type: "alert",    title: "High error rate detected",         preview: "API /v2/users returned 5xx errors (12 hits)",         body: "The /v2/users endpoint has been returning 500 errors at an elevated rate. 12 errors detected in the last 15 minutes. Average response time has increased to 4.2s. Please investigate the database connection pool.", time: "8 min ago",  user: "SY", read: false },
  { id: "3", type: "comment",  title: "David Okafor commented",           preview: "Great work on the landing page redesign!",            body: "Great work on the landing page redesign! The hero section animation is smooth and the CTA placement feels natural. One suggestion: maybe increase the contrast on the secondary text in dark mode.", time: "23 min ago", user: "DO", read: false },
  { id: "4", type: "system",   title: "Deployment completed",             preview: "v2.4.1 deployed to production successfully",          body: "Version 2.4.1 has been deployed to production. All health checks passed. 0 errors in the first 5 minutes. Rollback available until April 5.", time: "1 hr ago",   user: "CI", read: true },
  { id: "5", type: "security", title: "New login from unknown device",    preview: "Chrome on macOS, San Francisco, CA",                  body: "A new login was detected from Chrome on macOS in San Francisco, CA. If this was you, no action is needed. If you don't recognize this activity, please change your password immediately.", time: "2 hr ago",   user: "SE", read: true },
  { id: "6", type: "mention",  title: "Priya Sharma mentioned you",       preview: "Can you check the notification feature spec?",        body: "Can you check the notification feature spec? I've added the variant descriptions and the component standard notes. Want to make sure the icon choices align with what we discussed.", time: "3 hr ago",   user: "PS", read: true },
  { id: "7", type: "system",   title: "Scheduled maintenance",            preview: "Database maintenance window: April 5, 2-4am UTC",     body: "Scheduled database maintenance is planned for April 5, 2:00-4:00 AM UTC. Expected downtime is approximately 15 minutes. All active sessions will be preserved.", time: "5 hr ago",   user: "SY", read: true },
  { id: "8", type: "comment",  title: "Kai Nakamura replied",             preview: "I agree with the color token approach",               body: "I agree with the color token approach. Using CSS custom properties for the theme gives us the flexibility we need. I've tested it with all three variants and it works well.", time: "6 hr ago",   user: "KN", read: true },
];

const FILTERS: { label: string; value: FilterValue; count?: number }[] = [
  { label: "All", value: "all" },
  { label: "Unread", value: "unread" },
  { label: "Mentions", value: "mentions" },
  { label: "System", value: "system" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function NotificationsInbox() {
  const [filter, setFilter] = React.useState<FilterValue>("all");
  const [items, setItems] = React.useState(NOTIFICATIONS);
  const [expanded, setExpanded] = React.useState<string | null>(null);

  const unreadCount = items.filter((n) => !n.read).length;

  const filtered = items.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "mentions") return n.type === "mention";
    if (filter === "system") return n.type === "system";
    return true;
  });

  const markAllRead = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  const clearAll = () => setItems([]);
  const toggleRead = (id: string) => setItems((prev) => prev.map((n) => n.id === id ? { ...n, read: !n.read } : n));
  const dismiss = (id: string) => setItems((prev) => prev.filter((n) => n.id !== id));

  return (
    <div
      data-testid="notifications-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-4xl mb-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <BellRinging weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" style={{ animation: unreadCount > 0 ? "bellSwing 0.6s ease-in-out" : "none" }} />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                Notifications
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800/40 transition-colors duration-200"
            >
              <Checks weight="bold" className="w-3.5 h-3.5" />
              Mark all read
            </button>
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800/40 transition-colors duration-200"
            >
              <Trash weight="bold" className="w-3.5 h-3.5" />
              Clear all
            </button>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div
        className="mx-auto max-w-4xl mb-4"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
      >
        <div className="flex items-center gap-1 p-1 rounded-xl bg-primary-100/60 dark:bg-primary-900/40 w-fit">
          <Funnel weight="duotone" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500 ml-2 mr-1" />
          {FILTERS.map((f) => {
            const count = f.value === "unread" ? unreadCount : f.value === "mentions" ? items.filter((n) => n.type === "mention").length : f.value === "system" ? items.filter((n) => n.type === "system").length : items.length;
            return (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 [transition-timing-function:${SPRING}] ${
                  filter === f.value
                    ? "bg-tertiary-500/15 text-tertiary-700 dark:text-tertiary-300 shadow-sm"
                    : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"
                }`}
              >
                {f.label}
                <span className="ml-1.5 text-[10px] tabular-nums opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification List */}
      <div className="mx-auto max-w-4xl space-y-1.5">
        {filtered.map((n, i) => {
          const s = TYPE_STYLES[n.type];
          const Icon = s.icon;
          const isExpanded = expanded === n.id;

          return (
            <div
              key={n.id}
              className={`rounded-xl border transition-all duration-200 [transition-timing-function:${SPRING}] ${
                n.read
                  ? "bg-primary-50/50 dark:bg-primary-900/20 border-primary-200/40 dark:border-primary-800/40"
                  : "bg-white/80 dark:bg-primary-900/50 border-primary-200/60 dark:border-primary-800/60 backdrop-blur-sm"
              }`}
              style={{ animation: `fadeInLeft 0.4s ${SPRING} ${120 + i * 50}ms both` }}
            >
              <button
                onClick={() => setExpanded(isExpanded ? null : n.id)}
                className="w-full flex items-center gap-3 p-4 text-left"
              >
                {/* Unread dot */}
                <div className="flex-shrink-0 w-2 flex justify-center">
                  {!n.read && <span className={`w-2 h-2 rounded-full ${s.dot}`} />}
                </div>

                {/* Icon */}
                <div className={`flex-shrink-0 w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center`}>
                  <Icon weight="duotone" className={`w-4.5 h-4.5 ${s.text}`} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium truncate ${n.read ? "text-primary-600 dark:text-primary-300" : "text-primary-900 dark:text-primary-50"}`}>
                      {n.title}
                    </p>
                    <span className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[9px] font-medium ${s.bg} ${s.text}`}>
                      {s.label}
                    </span>
                  </div>
                  <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5 truncate">{n.preview}</p>
                </div>

                {/* Meta */}
                <div className="flex-shrink-0 flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-primary-200 dark:bg-primary-700 flex items-center justify-center text-[10px] font-bold text-primary-600 dark:text-primary-300">
                    {n.user}
                  </span>
                  <span className="text-[10px] text-primary-400 dark:text-primary-500 whitespace-nowrap w-16 text-right">
                    {n.time}
                  </span>
                  <CaretRight
                    weight="bold"
                    className={`w-3.5 h-3.5 text-primary-400 dark:text-primary-500 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`}
                  />
                </div>
              </button>

              {/* Expanded Detail */}
              {isExpanded && (
                <div
                  className="px-4 pb-4 pt-0 ml-14"
                  style={{ animation: `scaleIn 0.3s ${SPRING} both` }}
                >
                  <div className="rounded-lg bg-primary-50 dark:bg-primary-800/30 border border-primary-200/40 dark:border-primary-700/40 p-4">
                    <p className="text-sm text-primary-700 dark:text-primary-200 leading-relaxed">
                      {n.body}
                    </p>
                    <div className="flex items-center gap-2 mt-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleRead(n.id); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-tertiary-500/10 text-tertiary-700 dark:text-tertiary-300 text-xs font-medium hover:bg-tertiary-500/20 transition-colors duration-150"
                      >
                        <Eye weight="bold" className="w-3.5 h-3.5" />
                        {n.read ? "Mark unread" : "Mark read"}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); dismiss(n.id); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-primary-500 dark:text-primary-400 text-xs font-medium hover:bg-primary-100 dark:hover:bg-primary-800/40 transition-colors duration-150"
                      >
                        <Trash weight="bold" className="w-3.5 h-3.5" />
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Empty state */}
        {filtered.length === 0 && (
          <div
            className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/40 dark:border-primary-800/40 py-16 text-center"
            style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
          >
            <Bell weight="thin" className="w-12 h-12 text-primary-300 dark:text-primary-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-primary-500 dark:text-primary-400">No notifications</p>
            <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">You&apos;re all caught up</p>
          </div>
        )}
      </div>
    </div>
  );
}
