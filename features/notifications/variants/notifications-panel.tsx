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
  X,
  ArrowRight,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type NotificationType = "mention" | "system" | "alert" | "comment" | "security";
type CategoryTab = "all" | "comments" | "mentions" | "system" | "security";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  time: string;
  actionLabel?: string;
  read: boolean;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes slideInRight{0%{opacity:0;transform:translateX(100%)}100%{opacity:1;transform:translateX(0)}}
@keyframes slideOutRight{0%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(100%)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes swipeHint{0%,100%{transform:translateX(0)}50%{transform:translateX(-8px)}}
@keyframes bellPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}`;

/* ------------------------------------------------------------------ */
/*  Notification styling map                                           */
/* ------------------------------------------------------------------ */

const TYPE_STYLES: Record<NotificationType, { icon: typeof Bell; bg: string; text: string; label: string; category: CategoryTab }> = {
  mention:  { icon: At,          bg: "bg-accent-100 dark:bg-accent-900/40",       text: "text-accent-600 dark:text-accent-400",       label: "Mention",  category: "mentions" },
  system:   { icon: Info,        bg: "bg-primary-100 dark:bg-primary-800/60",     text: "text-primary-600 dark:text-primary-400",     label: "System",   category: "system" },
  alert:    { icon: Warning,     bg: "bg-warning-100 dark:bg-warning-900/40",     text: "text-warning-600 dark:text-warning-400",     label: "Alert",    category: "system" },
  comment:  { icon: ChatCircle,  bg: "bg-secondary-100 dark:bg-secondary-900/40", text: "text-secondary-600 dark:text-secondary-400", label: "Comment",  category: "comments" },
  security: { icon: ShieldCheck, bg: "bg-tertiary-100 dark:bg-tertiary-900/40",   text: "text-tertiary-600 dark:text-tertiary-400",   label: "Security", category: "security" },
};

const CATEGORY_TABS: { label: string; value: CategoryTab }[] = [
  { label: "All", value: "all" },
  { label: "Comments", value: "comments" },
  { label: "Mentions", value: "mentions" },
  { label: "System", value: "system" },
  { label: "Security", value: "security" },
];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const NOTIFICATIONS: Notification[] = [
  { id: "1",  type: "mention",  title: "Amara Chen mentioned you",          body: "Can you review the dashboard PR? I updated the chart animations.",                          time: "2 min ago",  actionLabel: "View PR",        read: false },
  { id: "2",  type: "alert",    title: "High error rate on /v2/users",      body: "12 errors in 15 minutes. Average response time increased to 4.2s.",                         time: "8 min ago",  actionLabel: "View logs",      read: false },
  { id: "3",  type: "comment",  title: "David Okafor commented",            body: "Great work on the landing page! One note: increase contrast on secondary text in dark mode.", time: "23 min ago", actionLabel: "View comment",   read: false },
  { id: "4",  type: "security", title: "New login detected",                body: "Chrome on macOS from San Francisco, CA. If unrecognized, change your password.",             time: "1 hr ago",   actionLabel: "Review",         read: false },
  { id: "5",  type: "system",   title: "Deployment v2.4.1 complete",        body: "All health checks passed. 0 errors in first 5 minutes. Rollback available until April 5.",   time: "2 hr ago",                                  read: true },
  { id: "6",  type: "mention",  title: "Priya Sharma tagged you",           body: "Check the notification feature spec. Want to confirm icon choices align.",                   time: "3 hr ago",   actionLabel: "View spec",      read: true },
  { id: "7",  type: "comment",  title: "Kai Nakamura replied",              body: "Agree with the color token approach. Tested with all three variants.",                       time: "5 hr ago",   actionLabel: "View thread",    read: true },
  { id: "8",  type: "system",   title: "Scheduled maintenance",             body: "Database maintenance: April 5, 2:00-4:00 AM UTC. ~15 min downtime.",                        time: "6 hr ago",                                  read: true },
  { id: "9",  type: "comment",  title: "Sofia Reyes approved",              body: "Feature PR #138 approved. Ready to merge when you are.",                                    time: "1 day ago",  actionLabel: "Merge PR",       read: true },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function NotificationsPanel() {
  const [isOpen, setIsOpen] = React.useState(true);
  const [category, setCategory] = React.useState<CategoryTab>("all");
  const [items, setItems] = React.useState(NOTIFICATIONS);
  const [dismissingId, setDismissingId] = React.useState<string | null>(null);

  const unreadCount = items.filter((n) => !n.read).length;

  const filtered = items.filter((n) => {
    if (category === "all") return true;
    return TYPE_STYLES[n.type].category === category;
  });

  const toggleRead = (id: string) => setItems((prev) => prev.map((n) => n.id === id ? { ...n, read: !n.read } : n));

  const dismiss = (id: string) => {
    setDismissingId(id);
    setTimeout(() => {
      setItems((prev) => prev.filter((n) => n.id !== id));
      setDismissingId(null);
    }, 300);
  };

  return (
    <div data-testid="notifications-page" className="min-h-screen bg-primary-50 dark:bg-primary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Page background with toggle button */}
      <div className="relative min-h-screen">
        {/* Toggle button when panel is closed */}
        {!isOpen && (
          <div
            className="fixed top-6 right-6 z-40"
            style={{ animation: `fadeIn 0.3s ${SPRING} both` }}
          >
            <button
              onClick={() => setIsOpen(true)}
              className="relative w-12 h-12 rounded-xl bg-tertiary-500 text-white dark:text-primary-950 shadow-lg shadow-tertiary-500/30 flex items-center justify-center hover:bg-tertiary-600 transition-colors duration-200"
            >
              <Bell weight="fill" className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-warning-500 flex items-center justify-center text-[10px] font-bold text-white" style={{ animation: "bellPulse 2s ease infinite" }}>
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Background content placeholder */}
        <div className="px-6 py-8 max-w-4xl mx-auto" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50 mb-2">Notifications</h1>
          <p className="text-sm text-primary-500 dark:text-primary-400">
            {isOpen ? "Panel is open \u2192" : "Click the bell icon to open the notification panel."}
          </p>
        </div>

        {/* Overlay */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-primary-950/20 dark:bg-primary-950/40 z-40"
            onClick={() => setIsOpen(false)}
            style={{ animation: `fadeIn 0.2s ${SPRING} both` }}
          />
        )}

        {/* Panel */}
        {isOpen && (
          <div
            className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 flex flex-col bg-white/95 dark:bg-primary-900/95 backdrop-blur-xl border-l border-primary-200/60 dark:border-primary-800/60 shadow-2xl shadow-primary-950/10"
            style={{ animation: `slideInRight 0.4s ${SPRING} both` }}
          >
            {/* Fixed Header */}
            <div className="flex-shrink-0 p-5 border-b border-primary-200/60 dark:border-primary-800/60">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <BellRinging weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
                  <h2 className="text-base font-semibold text-primary-900 dark:text-primary-50">Notifications</h2>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-tertiary-500/15 text-[10px] font-bold text-tertiary-700 dark:text-tertiary-300 tabular-nums">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800/40 transition-colors duration-150"
                >
                  <X weight="bold" className="w-4 h-4" />
                </button>
              </div>

              {/* Category tabs */}
              <div className="flex items-center gap-1 overflow-x-auto scrollbar-none -mx-1 px-1">
                <Funnel weight="duotone" className="w-3 h-3 text-primary-400 dark:text-primary-500 flex-shrink-0 mr-1" />
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => setCategory(tab.value)}
                    className={`flex-shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all duration-200 [transition-timing-function:${SPRING}] ${
                      category === tab.value
                        ? "bg-tertiary-500/15 text-tertiary-700 dark:text-tertiary-300"
                        : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filtered.map((n, i) => {
                const s = TYPE_STYLES[n.type];
                const Icon = s.icon;
                const isDismissing = dismissingId === n.id;

                return (
                  <div
                    key={n.id}
                    className={`group relative rounded-xl border transition-all duration-300 [transition-timing-function:${SPRING}] ${
                      isDismissing ? "opacity-0 translate-x-full" : ""
                    } ${
                      n.read
                        ? "bg-primary-50/40 dark:bg-primary-800/20 border-primary-200/30 dark:border-primary-700/30"
                        : "bg-white/70 dark:bg-primary-800/40 border-primary-200/50 dark:border-primary-700/50"
                    }`}
                    style={{ animation: isDismissing ? "none" : `fadeInUp 0.35s ${SPRING} ${60 + i * 40}ms both` }}
                  >
                    <div className="p-3.5">
                      {/* Card header */}
                      <div className="flex items-start gap-3">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center`}>
                          <Icon weight="duotone" className={`w-4 h-4 ${s.text}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-medium truncate ${n.read ? "text-primary-600 dark:text-primary-300" : "text-primary-900 dark:text-primary-50"}`}>
                              {n.title}
                            </p>
                            {!n.read && <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-tertiary-500" />}
                          </div>
                          <p className="text-xs text-primary-500 dark:text-primary-400 mt-1 line-clamp-2 leading-relaxed">
                            {n.body}
                          </p>
                          <div className="flex items-center justify-between mt-2.5">
                            <span className="text-[10px] text-primary-400 dark:text-primary-500">{n.time}</span>
                            {n.actionLabel && (
                              <button className="flex items-center gap-1 text-[11px] font-medium text-tertiary-600 dark:text-tertiary-400 hover:text-tertiary-700 dark:hover:text-tertiary-300 transition-colors duration-150">
                                {n.actionLabel}
                                <ArrowRight weight="bold" className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Swipe hint + quick actions on hover */}
                      <div className="absolute top-2 right-2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        <button
                          onClick={() => toggleRead(n.id)}
                          className="w-6 h-6 rounded flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-700/40 transition-colors duration-100"
                          title={n.read ? "Mark unread" : "Mark read"}
                        >
                          {n.read ? <Eye weight="bold" className="w-3 h-3" /> : <CheckCircle weight="bold" className="w-3 h-3" />}
                        </button>
                        <button
                          onClick={() => dismiss(n.id)}
                          className="w-6 h-6 rounded flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-warning-100 dark:hover:bg-warning-900/30 hover:text-warning-600 dark:hover:text-warning-400 transition-colors duration-100"
                          title="Dismiss"
                        >
                          <Trash weight="bold" className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Swipe-to-dismiss visual hint bar */}
                    <div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r bg-primary-300/0 group-hover:bg-primary-300/40 dark:group-hover:bg-primary-600/40 transition-colors duration-200"
                      style={{ animation: "swipeHint 3s ease-in-out 2s infinite" }}
                    />
                  </div>
                );
              })}

              {/* Empty state */}
              {filtered.length === 0 && (
                <div className="py-12 text-center" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
                  <Bell weight="thin" className="w-10 h-10 text-primary-300 dark:text-primary-600 mx-auto mb-2" />
                  <p className="text-sm text-primary-500 dark:text-primary-400">
                    {category === "all" ? "No notifications" : `No ${category} notifications`}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 p-4 border-t border-primary-200/60 dark:border-primary-800/60">
              <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-tertiary-500/10 text-tertiary-700 dark:text-tertiary-300 text-sm font-medium hover:bg-tertiary-500/20 transition-colors duration-200">
                View all notifications
                <ArrowRight weight="bold" className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
