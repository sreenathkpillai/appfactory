"use client";

import * as React from "react";
import {
  Megaphone,
  Sparkle,
  Bug,
  ArrowsClockwise,
  ShieldCheck,
  ThumbsUp,
  ChatCircle,
  Share,
  PushPin,
  CaretDown,
  CaretUp,
  ArrowDown,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Category = "all" | "features" | "fixes" | "updates" | "security";

interface Announcement {
  id: string;
  title: string;
  date: string;
  author: string;
  authorInitials: string;
  body: string;
  category: Exclude<Category, "all">;
  isPinned?: boolean;
  thumbsUp: number;
  comments: number;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scalePop{0%{opacity:0;transform:scale(0.6)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Category styling                                                   */
/* ------------------------------------------------------------------ */

const CATEGORY_STYLES: Record<
  Exclude<Category, "all">,
  { icon: typeof Sparkle; bg: string; text: string; border: string; label: string }
> = {
  features: {
    icon: Sparkle,
    bg: "bg-tertiary-100 dark:bg-tertiary-900/40",
    text: "text-tertiary-700 dark:text-tertiary-300",
    border: "border-tertiary-200 dark:border-tertiary-800",
    label: "Feature",
  },
  fixes: {
    icon: Bug,
    bg: "bg-secondary-100 dark:bg-secondary-900/40",
    text: "text-secondary-700 dark:text-secondary-300",
    border: "border-secondary-200 dark:border-secondary-800",
    label: "Fix",
  },
  updates: {
    icon: ArrowsClockwise,
    bg: "bg-primary-100 dark:bg-primary-900/40",
    text: "text-primary-700 dark:text-primary-300",
    border: "border-primary-200 dark:border-primary-800",
    label: "Update",
  },
  security: {
    icon: ShieldCheck,
    bg: "bg-error-100 dark:bg-error-900/40",
    text: "text-error-700 dark:text-error-300",
    border: "border-error-200 dark:border-error-800",
    label: "Security",
  },
};

const TABS: { value: Category; label: string }[] = [
  { value: "all", label: "All" },
  { value: "features", label: "Features" },
  { value: "fixes", label: "Fixes" },
  { value: "updates", label: "Updates" },
  { value: "security", label: "Security" },
];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ALL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "1", title: "Introducing Collaborative Editing", date: "April 2, 2026",
    author: "Amara Chen", authorInitials: "AC",
    body: "We're thrilled to announce real-time collaborative editing. Multiple team members can now work on the same document simultaneously with live cursor presence, inline commenting, and automatic conflict resolution. This has been our most-requested feature and we're excited to finally ship it.",
    category: "features", isPinned: true, thumbsUp: 47, comments: 12,
  },
  {
    id: "2", title: "Critical Auth Session Fix", date: "March 28, 2026",
    author: "Kai Nakamura", authorInitials: "KN",
    body: "Fixed an intermittent session expiry bug that caused unexpected logouts on mobile Safari. The root cause was incorrect refresh token rotation timing combined with SameSite cookie attribute handling on cross-origin embeds. All sessions are now stable across browsers.",
    category: "fixes", thumbsUp: 23, comments: 5,
  },
  {
    id: "3", title: "Dashboard Performance 2.0", date: "March 24, 2026",
    author: "David Okafor", authorInitials: "DO",
    body: "Initial load times reduced by 60% through virtualized table rendering, Prisma query batching, and service worker pre-caching. Datasets of 10k+ rows now render smoothly. Skeleton loading states added for all widgets.",
    category: "updates", thumbsUp: 31, comments: 8,
  },
  {
    id: "4", title: "Security Patch: XSS in Markdown Renderer", date: "March 20, 2026",
    author: "Priya Sharma", authorInitials: "PS",
    body: "Patched a stored XSS vulnerability in the markdown renderer where unsanitized HTML in code blocks could execute arbitrary scripts. All markdown content is now processed through DOMPurify before rendering. No evidence of exploitation in production.",
    category: "security", thumbsUp: 56, comments: 15,
  },
  {
    id: "5", title: "Custom Webhook Builder", date: "March 15, 2026",
    author: "Sofia Reyes", authorInitials: "SR",
    body: "Configure outbound webhooks for any event type with a visual builder. Includes retry policies with exponential backoff, delivery logs with request/response inspection, and HMAC signature verification for payload integrity.",
    category: "features", thumbsUp: 19, comments: 4,
  },
  {
    id: "6", title: "Search Indexing Hotfix", date: "March 10, 2026",
    author: "Marcus Johnson", authorInitials: "MJ",
    body: "Full-text search was returning stale results after bulk imports due to a race condition in the indexing pipeline. Rebuilt the pipeline with an async queue and added UTF-8 tokenization support for CJK characters.",
    category: "fixes", thumbsUp: 14, comments: 3,
  },
  {
    id: "7", title: "WCAG 2.2 AA Compliance", date: "March 5, 2026",
    author: "Amara Chen", authorInitials: "AC",
    body: "Comprehensive accessibility pass across all portal pages. Keyboard navigation, screen reader announcements, focus-visible rings, and color contrast ratios all meet WCAG 2.2 AA standards. Audited with axe-core and manual screen reader testing.",
    category: "updates", thumbsUp: 28, comments: 7,
  },
  {
    id: "8", title: "API Rate Limiting Overhaul", date: "February 28, 2026",
    author: "Kai Nakamura", authorInitials: "KN",
    body: "Migrated from fixed-window to sliding-window rate limiting. New X-RateLimit-* headers provide better visibility into quota usage. Per-endpoint limits are now configurable via the admin dashboard.",
    category: "updates", thumbsUp: 11, comments: 2,
  },
];

const PAGE_SIZE = 4;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ChangelogCards() {
  const [tab, setTab] = React.useState<Category>("all");
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(new Set());
  const [likedIds, setLikedIds] = React.useState<Set<string>>(new Set());
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleLike = (id: string) =>
    setLikedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const filtered = ALL_ANNOUNCEMENTS.filter(
    (a) => tab === "all" || a.category === tab
  );

  const pinned = filtered.find((a) => a.isPinned);
  const unpinned = filtered.filter((a) => !a.isPinned);
  const visible = unpinned.slice(0, visibleCount);
  const hasMore = visibleCount < unpinned.length;

  const renderCard = (a: Announcement, idx: number, isPinnedCard: boolean) => {
    const s = CATEGORY_STYLES[a.category];
    const Icon = s.icon;
    const isOpen = expandedIds.has(a.id);
    const isLiked = likedIds.has(a.id);
    const delay = isPinnedCard ? 100 : 200 + idx * 80;
    const preview = a.body.length > 140 ? a.body.slice(0, 140) + "..." : a.body;

    return (
      <article
        key={a.id}
        className={cn(
          "rounded-xl border bg-white/80 dark:bg-primary-900/40",
          "border-primary-200/60 dark:border-primary-800/50",
          "backdrop-blur-sm shadow-sm",
          "hover:shadow-md hover:shadow-primary-200/30 dark:hover:shadow-primary-900/30",
          "transition-all duration-300",
          "active:scale-[0.98]",
          isPinnedCard && "border-l-4 border-l-tertiary-400 dark:border-l-tertiary-600"
        )}
        style={{ animation: `fadeInUp 0.5s ${SPRING} ${delay}ms both` }}
      >
        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 flex-wrap">
              {isPinnedCard && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-tertiary-100 dark:bg-tertiary-900/40 text-xs font-semibold text-tertiary-700 dark:text-tertiary-300 border border-tertiary-200 dark:border-tertiary-800">
                  <PushPin weight="fill" className="w-3 h-3" />
                  Pinned
                </span>
              )}
              <span className={cn("px-2 py-0.5 rounded-md text-xs font-medium border", s.bg, s.text, s.border)}>
                <Icon weight="duotone" className="w-3 h-3 inline-block mr-1 -mt-0.5" />
                {s.label}
              </span>
            </div>
            <span className="text-xs text-primary-400 dark:text-primary-500 whitespace-nowrap">
              {a.date}
            </span>
          </div>

          {/* Title */}
          <h3 className={cn(
            "font-semibold text-primary-900 dark:text-primary-50 mb-2",
            isPinnedCard ? "text-base" : "text-sm"
          )}>
            {a.title}
          </h3>

          {/* Author */}
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full bg-primary-200 dark:bg-primary-700 flex items-center justify-center">
              <span className="text-[10px] font-semibold text-primary-600 dark:text-primary-300">
                {a.authorInitials}
              </span>
            </div>
            <span className="text-xs text-primary-500 dark:text-primary-400">{a.author}</span>
          </div>

          {/* Body */}
          <p className="text-xs text-primary-600 dark:text-primary-400 leading-relaxed">
            {isOpen ? a.body : preview}
          </p>

          {a.body.length > 140 && (
            <button
              type="button"
              onClick={() => toggleExpand(a.id)}
              aria-expanded={isOpen}
              aria-label={isOpen ? "Collapse announcement" : "Read more"}
              className="mt-2 flex items-center gap-1 text-xs font-medium text-tertiary-600 dark:text-tertiary-400 hover:text-tertiary-700 dark:hover:text-tertiary-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 rounded"
            >
              {isOpen ? <CaretUp weight="bold" className="w-3 h-3" /> : <CaretDown weight="bold" className="w-3 h-3" />}
              {isOpen ? "Show less" : "Read more"}
            </button>
          )}

          {/* Reactions */}
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-primary-100 dark:border-primary-800/50">
            <button
              type="button"
              onClick={() => toggleLike(a.id)}
              aria-label={isLiked ? "Remove reaction" : "React with thumbs up"}
              className={cn(
                "flex items-center gap-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 rounded active:scale-[0.98]",
                isLiked
                  ? "text-tertiary-600 dark:text-tertiary-400 font-semibold"
                  : "text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
              )}
            >
              <ThumbsUp weight={isLiked ? "fill" : "regular"} className="w-4 h-4" />
              {a.thumbsUp + (isLiked ? 1 : 0)}
            </button>
            <span className="flex items-center gap-1.5 text-xs text-primary-400 dark:text-primary-500">
              <ChatCircle weight="regular" className="w-4 h-4" />
              {a.comments}
            </span>
            <button
              type="button"
              aria-label="Share announcement"
              className="flex items-center gap-1.5 text-xs text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 rounded ml-auto active:scale-[0.98]"
            >
              <Share weight="regular" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
    );
  };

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
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <Megaphone weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                Announcements
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {ALL_ANNOUNCEMENTS.length} posts
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => { setTab(t.value); setVisibleCount(PAGE_SIZE); }}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200",
                  "active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400",
                  tab === t.value
                    ? "bg-primary-900 dark:bg-primary-100 text-white dark:text-primary-900"
                    : "bg-primary-100 dark:bg-primary-800/50 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/50"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div
            className="text-center py-20"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 0.1s both` }}
          >
            <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-800/50 flex items-center justify-center mx-auto mb-3">
              <Megaphone weight="duotone" className="w-6 h-6 text-primary-400 dark:text-primary-500" />
            </div>
            <p className="text-sm font-medium text-primary-500 dark:text-primary-400">
              No announcements in this category yet.
            </p>
          </div>
        )}

        {/* Pinned card */}
        {pinned && (
          <div className="mb-4">
            {renderCard(pinned, 0, true)}
          </div>
        )}

        {/* Card feed */}
        <div className="space-y-4">
          {visible.map((a, idx) => renderCard(a, idx, false))}
        </div>

        {/* Load more */}
        {hasMore && (
          <div
            className="mt-6 flex justify-center"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 0.3s both` }}
          >
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              aria-label="Load more announcements"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-primary-900/50 border border-primary-200 dark:border-primary-800 text-xs font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-800/50 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400"
            >
              <ArrowDown weight="bold" className="w-3.5 h-3.5" />
              Load more
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
