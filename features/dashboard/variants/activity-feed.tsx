"use client";

import { cn } from "@/lib/utils";

/**
 * Activity Feed Dashboard Variant
 *
 * Activity-focused dashboard with a timeline layout showing recent actions,
 * user avatars, action type badges, and relative timestamps.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - Server component passes activityItems and summary stats as props
 */

interface ActivityItem {
  id: string;
  action: "created" | "updated" | "deleted" | "commented" | "archived";
  subject: string;
  description?: string;
  user: {
    name: string;
    initials: string;
  };
  timestamp: string;
  model?: string;
}

interface FeedSummary {
  label: string;
  count: number;
}

interface ActivityFeedProps {
  items?: ActivityItem[];
  summary?: FeedSummary[];
  greeting?: string;
}

const actionConfig: Record<string, { label: string; colorClass: string; icon: JSX.Element }> = {
  created: {
    label: "Created",
    colorClass: "bg-success/10 text-success",
    icon: (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    ),
  },
  updated: {
    label: "Updated",
    colorClass: "bg-primary-500/10 text-primary-500",
    icon: (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
      </svg>
    ),
  },
  deleted: {
    label: "Deleted",
    colorClass: "bg-error/10 text-error",
    icon: (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
      </svg>
    ),
  },
  commented: {
    label: "Commented",
    colorClass: "bg-secondary-500/10 text-secondary-500",
    icon: (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
      </svg>
    ),
  },
  archived: {
    label: "Archived",
    colorClass: "bg-text-muted/10 text-text-muted",
    icon: (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
      </svg>
    ),
  },
};

function UserAvatar({ initials }: { initials: string }) {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-500/10 text-xs font-semibold text-primary-500">
      {initials}
    </div>
  );
}

const defaultItems: ActivityItem[] = [
  { id: "1", action: "created", subject: "New user registered", description: "jane.doe@example.com signed up via credentials", user: { name: "System", initials: "SY" }, timestamp: "2 minutes ago", model: "User" },
  { id: "2", action: "updated", subject: "Invoice #4521 modified", description: "Status changed from draft to pending", user: { name: "Alex Chen", initials: "AC" }, timestamp: "15 minutes ago", model: "Invoice" },
  { id: "3", action: "commented", subject: "Note added to Project Alpha", description: "Milestone 2 deliverables reviewed", user: { name: "Sam Rivera", initials: "SR" }, timestamp: "42 minutes ago", model: "Project" },
  { id: "4", action: "deleted", subject: "Draft entry removed", description: "Unused template cleaned up", user: { name: "Alex Chen", initials: "AC" }, timestamp: "1 hour ago", model: "Template" },
  { id: "5", action: "created", subject: "Report generated", description: "Monthly analytics export completed", user: { name: "System", initials: "SY" }, timestamp: "3 hours ago", model: "Report" },
  { id: "6", action: "archived", subject: "Project Beta archived", description: "Moved to completed projects", user: { name: "Sam Rivera", initials: "SR" }, timestamp: "5 hours ago", model: "Project" },
];

const defaultSummary: FeedSummary[] = [
  { label: "Actions today", count: 24 },
  { label: "Active users", count: 8 },
  { label: "Models affected", count: 5 },
];

export default function ActivityFeedDashboard({
  items = defaultItems,
  summary = defaultSummary,
  greeting = "Welcome back",
}: ActivityFeedProps) {
  return (
    <div className="w-full space-y-6" data-testid="dashboard-container">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{greeting}</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Recent activity across your application.
          </p>
        </div>
        <div className="hidden items-center gap-4 sm:flex">
          {summary.map((s) => (
            <div key={s.label} className="text-right">
              <p className="text-lg font-bold text-text-primary">{s.count}</p>
              <p className="text-xs text-text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile summary */}
      <div className="grid grid-cols-3 gap-3 sm:hidden">
        {summary.map((s) => (
          <div key={s.label} className="rounded-lg border border-border bg-surface p-3 text-center">
            <p className="text-lg font-bold text-text-primary">{s.count}</p>
            <p className="text-xs text-text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Activity timeline */}
      <div
        className="rounded-xl border border-border bg-surface"
        data-testid="dashboard-feed"
      >
        <div className="border-b border-border px-5 py-3">
          <h2 className="text-sm font-semibold text-text-primary">Activity Feed</h2>
        </div>
        <div className="divide-y divide-border">
          {items.map((item) => {
            const config = actionConfig[item.action] ?? actionConfig.created;
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-surface-hover"
                data-testid="dashboard-feed-item"
              >
                {/* Timeline dot */}
                <div className="relative flex flex-col items-center">
                  <UserAvatar initials={item.user.initials} />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text-primary">{item.user.name}</span>
                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", config.colorClass)}>
                      {config.icon}
                      {config.label}
                    </span>
                    {item.model && (
                      <span className="rounded bg-surface-hover px-1.5 py-0.5 text-xs text-text-muted">
                        {item.model}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-text-primary">{item.subject}</p>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-text-secondary">{item.description}</p>
                  )}
                  <p className="mt-1 text-xs text-text-muted">{item.timestamp}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
