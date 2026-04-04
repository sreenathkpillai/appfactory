"use client";

import * as React from "react";
import {
  Megaphone,
  Tag,
  Bug,
  Sparkle,
  Lightning,
  ShieldWarning,
  MagnifyingGlass,
  Funnel,
  CaretDown,
  CaretUp,
  Bell,
  Check,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ChangeType = "feature" | "fix" | "improvement" | "breaking";

interface ChangeEntry {
  id: string;
  version: string;
  date: string;
  title: string;
  description: string;
  type: ChangeType;
  isLatest?: boolean;
  details: string[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scalePop{0%{opacity:0;transform:scale(0.6)}100%{opacity:1;transform:scale(1)}}
@keyframes growDown{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:600px}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Change type styling                                                */
/* ------------------------------------------------------------------ */

const TYPE_STYLES: Record<
  ChangeType,
  { icon: typeof Tag; bg: string; text: string; border: string; label: string; dot: string }
> = {
  feature: {
    icon: Sparkle,
    bg: "bg-tertiary-100 dark:bg-tertiary-900/40",
    text: "text-tertiary-700 dark:text-tertiary-300",
    border: "border-tertiary-200 dark:border-tertiary-800",
    label: "Feature",
    dot: "bg-tertiary-500",
  },
  fix: {
    icon: Bug,
    bg: "bg-secondary-100 dark:bg-secondary-900/40",
    text: "text-secondary-700 dark:text-secondary-300",
    border: "border-secondary-200 dark:border-secondary-800",
    label: "Fix",
    dot: "bg-secondary-500",
  },
  improvement: {
    icon: Lightning,
    bg: "bg-primary-100 dark:bg-primary-900/40",
    text: "text-primary-700 dark:text-primary-300",
    border: "border-primary-200 dark:border-primary-800",
    label: "Improvement",
    dot: "bg-primary-500",
  },
  breaking: {
    icon: ShieldWarning,
    bg: "bg-error-100 dark:bg-error-900/40",
    text: "text-error-700 dark:text-error-300",
    border: "border-error-200 dark:border-error-800",
    label: "Breaking",
    dot: "bg-error-500",
  },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ENTRIES: ChangeEntry[] = [
  {
    id: "1", version: "v2.4.0", date: "April 2, 2026", title: "Collaborative Editing & Presence",
    description: "Real-time multiplayer editing with cursor presence, conflict resolution, and inline commenting.",
    type: "feature", isLatest: true,
    details: ["Live cursor presence for up to 25 concurrent editors", "Operational transform engine for conflict-free merges", "Inline threaded comments with @mentions", "Presence sidebar showing active collaborators"],
  },
  {
    id: "2", version: "v2.3.2", date: "March 28, 2026", title: "Dashboard Performance Overhaul",
    description: "Reduced initial load time by 60% through lazy loading and query optimization.",
    type: "improvement",
    details: ["Virtualized table rendering for 10k+ row datasets", "Prisma query batching reduces DB round-trips by 4x", "Skeleton loading states for all dashboard widgets", "Service worker pre-caching for offline-ready shell"],
  },
  {
    id: "3", version: "v2.3.1", date: "March 24, 2026", title: "Auth Session Fix",
    description: "Fixed intermittent session expiry causing unexpected logouts on mobile browsers.",
    type: "fix",
    details: ["Corrected refresh token rotation timing on Safari", "Added session heartbeat to prevent idle timeouts", "Fixed cookie SameSite attribute for cross-origin embeds"],
  },
  {
    id: "4", version: "v2.3.0", date: "March 18, 2026", title: "API v2 Migration",
    description: "Breaking change: v1 REST endpoints are removed. All consumers must migrate to v2.",
    type: "breaking",
    details: ["Removed /api/v1/* routes", "New pagination format uses cursor-based tokens", "Rate limiting headers changed to X-RateLimit-* prefix", "Migration guide available at /docs/v2-migration"],
  },
  {
    id: "5", version: "v2.2.0", date: "March 10, 2026", title: "Custom Webhooks",
    description: "Configure outbound webhooks for any event type with retry policies and delivery logs.",
    type: "feature",
    details: ["Webhook builder UI with event type picker", "Exponential backoff retry with configurable max attempts", "Delivery log with request/response inspection", "HMAC signature verification for payload integrity"],
  },
  {
    id: "6", version: "v2.1.3", date: "March 5, 2026", title: "Search Indexing Hotfix",
    description: "Fixed full-text search returning stale results after bulk imports.",
    type: "fix",
    details: ["Rebuilt search index pipeline with async queue", "Added index health monitoring endpoint", "Fixed UTF-8 tokenization for CJK characters"],
  },
  {
    id: "7", version: "v2.1.2", date: "February 28, 2026", title: "Accessibility Improvements",
    description: "WCAG 2.2 AA compliance pass across all portal pages.",
    type: "improvement",
    details: ["Keyboard navigation for all interactive elements", "Screen reader announcements for dynamic content", "Focus-visible rings on all focusable elements", "Color contrast ratios meet 4.5:1 minimum"],
  },
];

const FILTER_OPTIONS: { value: ChangeType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "feature", label: "Features" },
  { value: "fix", label: "Fixes" },
  { value: "improvement", label: "Improvements" },
  { value: "breaking", label: "Breaking" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ChangelogTimeline() {
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<ChangeType | "all">("all");
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const [subscribed, setSubscribed] = React.useState(false);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const filtered = ENTRIES.filter((e) => {
    const matchesFilter = filter === "all" || e.type === filter;
    const matchesSearch =
      !search ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.version.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div
      data-testid="changelog-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div
          className="mb-8"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
                <Megaphone weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                  Changelog
                </h1>
                <p className="text-xs text-primary-500 dark:text-primary-400">
                  {ENTRIES.length} releases
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSubscribed((s) => !s)}
              aria-label={subscribed ? "Unsubscribe from updates" : "Subscribe to updates"}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-200",
                "active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400",
                subscribed
                  ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300 border border-tertiary-200 dark:border-tertiary-800"
                  : "bg-tertiary-600 dark:bg-tertiary-500 text-white hover:bg-tertiary-700 dark:hover:bg-tertiary-400"
              )}
            >
              {subscribed ? <Check weight="bold" className="w-3.5 h-3.5" /> : <Bell weight="duotone" className="w-3.5 h-3.5" />}
              {subscribed ? "Subscribed" : "Subscribe"}
            </button>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400 dark:text-primary-500" />
              <input
                type="text"
                placeholder="Search releases..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search releases"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-primary-900/50 border border-primary-200 dark:border-primary-800 text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none focus:ring-2 focus:ring-tertiary-400/50 transition-shadow"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <Funnel weight="duotone" className="w-4 h-4 text-primary-400 dark:text-primary-500 flex-shrink-0" />
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFilter(opt.value)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-all duration-200",
                    "active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400",
                    filter === opt.value
                      ? "bg-primary-900 dark:bg-primary-100 text-white dark:text-primary-900"
                      : "bg-primary-100 dark:bg-primary-800/50 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/50"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Connecting line */}
          <div
            className="absolute left-[19px] top-4 bottom-0 w-px bg-primary-200/60 dark:bg-primary-800/50"
            style={{ animation: `growDown 0.8s ${SPRING} 0.2s both`, transformOrigin: "top" }}
          />

          {filtered.length === 0 && (
            <div className="text-center py-16 text-primary-400 dark:text-primary-500 text-sm">
              No releases match your search.
            </div>
          )}

          {filtered.map((entry, idx) => {
            const s = TYPE_STYLES[entry.type];
            const Icon = s.icon;
            const isOpen = expanded.has(entry.id);
            const delay = 100 + idx * 80;

            return (
              <div
                key={entry.id}
                className="relative pl-12 pb-8 last:pb-0"
                style={{ animation: `fadeInUp 0.5s ${SPRING} ${delay}ms both` }}
              >
                {/* Timeline dot */}
                <div
                  className={cn(
                    "absolute left-0 top-1 w-[38px] h-[38px] rounded-full flex items-center justify-center",
                    "ring-4 ring-primary-50 dark:ring-primary-950",
                    s.bg
                  )}
                  style={{ animation: `scalePop 0.4s ${SPRING} ${delay}ms both` }}
                >
                  <Icon weight="duotone" className={cn("w-4 h-4", s.text)} />
                </div>

                {/* Card */}
                <div
                  className={cn(
                    "rounded-xl border bg-white/80 dark:bg-primary-900/40",
                    "border-primary-200/60 dark:border-primary-800/50",
                    "backdrop-blur-sm shadow-sm",
                    "hover:shadow-md hover:shadow-primary-200/30 dark:hover:shadow-primary-900/30",
                    "transition-shadow duration-300",
                    entry.isLatest && "ring-2 ring-tertiary-300/50 dark:ring-tertiary-700/50"
                  )}
                >
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-primary-100 dark:bg-primary-800/60 text-xs font-mono font-semibold text-primary-700 dark:text-primary-300">
                        {entry.version}
                      </span>
                      <span className={cn("px-2 py-0.5 rounded-md text-xs font-medium border", s.bg, s.text, s.border)}>
                        {s.label}
                      </span>
                      {entry.isLatest && (
                        <span className="px-2 py-0.5 rounded-md bg-tertiary-100 dark:bg-tertiary-900/40 text-xs font-semibold text-tertiary-700 dark:text-tertiary-300 border border-tertiary-200 dark:border-tertiary-800">
                          New
                        </span>
                      )}
                      <span className="ml-auto text-xs text-primary-400 dark:text-primary-500">
                        {entry.date}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-50 mb-1">
                      {entry.title}
                    </h3>
                    <p className="text-xs text-primary-600 dark:text-primary-400 leading-relaxed">
                      {entry.description}
                    </p>

                    {/* Expand/Collapse */}
                    <button
                      type="button"
                      onClick={() => toggle(entry.id)}
                      aria-expanded={isOpen}
                      aria-label={isOpen ? "Collapse details" : "Expand details"}
                      className="mt-3 flex items-center gap-1 text-xs font-medium text-tertiary-600 dark:text-tertiary-400 hover:text-tertiary-700 dark:hover:text-tertiary-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 rounded active:scale-[0.98]"
                    >
                      {isOpen ? <CaretUp weight="bold" className="w-3 h-3" /> : <CaretDown weight="bold" className="w-3 h-3" />}
                      {isOpen ? "Hide details" : `${entry.details.length} changes`}
                    </button>

                    {/* Details */}
                    {isOpen && (
                      <ul
                        className="mt-3 space-y-1.5 border-t border-primary-100 dark:border-primary-800/50 pt-3"
                        style={{ animation: `slideDown 0.35s ${SPRING} both`, overflow: "hidden" }}
                      >
                        {entry.details.map((d, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-primary-600 dark:text-primary-400">
                            <span className={cn("w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0", s.dot)} />
                            {d}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
