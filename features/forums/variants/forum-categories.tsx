"use client";

import * as React from "react";
import {
  MagnifyingGlass,
  PushPin,
  Plus,
  Users,
  ChatCircleDots,
  Fire,
  CaretRight,
  Lightning,
  Gear,
  Palette,
  Code,
  Megaphone,
  BookOpen,
  Lightbulb,
  Bug,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface CategoryTopic {
  title: string;
  author: string;
  timestamp: string;
}

interface ForumCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  borderColor: string;
  bgColor: string;
  topicCount: number;
  postCount: number;
  subcategoryCount: number;
  latestTopic: CategoryTopic;
}

interface PinnedTopic {
  id: string;
  title: string;
  category: string;
  categoryColor: string;
  replies: number;
  views: number;
  author: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.6}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const CATEGORIES: ForumCategory[] = [
  {
    id: "general",
    name: "General Discussion",
    description: "Open conversations about anything related to the platform. Share ideas, ask questions, and connect with the community.",
    icon: ChatCircleDots,
    color: "text-primary-600 dark:text-primary-400",
    borderColor: "border-l-primary-500",
    bgColor: "bg-primary-50 dark:bg-primary-950/40",
    topicCount: 342,
    postCount: 2847,
    subcategoryCount: 3,
    latestTopic: { title: "Welcome to the new forum redesign", author: "Elena Vasquez", timestamp: "12m ago" },
  },
  {
    id: "announcements",
    name: "Announcements",
    description: "Official updates, feature releases, and important notices from the team.",
    icon: Megaphone,
    color: "text-secondary-600 dark:text-secondary-400",
    borderColor: "border-l-secondary-500",
    bgColor: "bg-secondary-50 dark:bg-secondary-950/40",
    topicCount: 56,
    postCount: 420,
    subcategoryCount: 0,
    latestTopic: { title: "v3.2 release notes — dark mode improvements", author: "Dev Team", timestamp: "3h ago" },
  },
  {
    id: "dev",
    name: "Development & APIs",
    description: "Technical discussions about APIs, integrations, SDKs, and development workflows.",
    icon: Code,
    color: "text-tertiary-600 dark:text-tertiary-400",
    borderColor: "border-l-tertiary-500",
    bgColor: "bg-tertiary-50 dark:bg-tertiary-950/40",
    topicCount: 891,
    postCount: 6234,
    subcategoryCount: 5,
    latestTopic: { title: "Best practices for webhook retry logic", author: "Marcus Chen", timestamp: "28m ago" },
  },
  {
    id: "design",
    name: "Design & UX",
    description: "Share design work, discuss UX patterns, get feedback on prototypes and visual concepts.",
    icon: Palette,
    color: "text-primary-600 dark:text-primary-400",
    borderColor: "border-l-primary-400",
    bgColor: "bg-primary-50 dark:bg-primary-950/40",
    topicCount: 214,
    postCount: 1567,
    subcategoryCount: 2,
    latestTopic: { title: "Component spacing audit results", author: "Anya Petrov", timestamp: "1h ago" },
  },
  {
    id: "bugs",
    name: "Bug Reports",
    description: "Report issues, track fixes, and help us improve the platform stability.",
    icon: Bug,
    color: "text-red-600 dark:text-red-400",
    borderColor: "border-l-red-500",
    bgColor: "bg-red-50 dark:bg-red-950/40",
    topicCount: 167,
    postCount: 934,
    subcategoryCount: 0,
    latestTopic: { title: "Safari rendering glitch in data tables", author: "Jordan Liu", timestamp: "45m ago" },
  },
  {
    id: "ideas",
    name: "Feature Requests",
    description: "Suggest new features, vote on community ideas, and shape the product roadmap.",
    icon: Lightbulb,
    color: "text-amber-600 dark:text-amber-400",
    borderColor: "border-l-amber-500",
    bgColor: "bg-amber-50 dark:bg-amber-950/40",
    topicCount: 423,
    postCount: 3102,
    subcategoryCount: 1,
    latestTopic: { title: "Proposal: keyboard shortcut customization", author: "Sam Okafor", timestamp: "2h ago" },
  },
];

const PINNED: PinnedTopic[] = [
  { id: "p1", title: "Community Guidelines — please read before posting", category: "Announcements", categoryColor: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/50 dark:text-secondary-300", replies: 12, views: 4521, author: "Moderator" },
  { id: "p2", title: "Getting started with the API — comprehensive guide", category: "Development", categoryColor: "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/50 dark:text-tertiary-300", replies: 87, views: 12340, author: "Dev Team" },
  { id: "p3", title: "Roadmap Q2 2026 — what we are building next", category: "Announcements", categoryColor: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/50 dark:text-secondary-300", replies: 156, views: 8903, author: "Product Team" },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function CategoryCard({ cat, index }: { cat: ForumCategory; index: number }) {
  const [hovered, setHovered] = React.useState(false);
  const Icon = cat.icon;

  return (
    <div
      className={cn(
        "group relative flex gap-4 rounded-xl border-l-4 p-4 sm:p-5",
        "bg-white/70 dark:bg-white/[0.04]",
        "border border-primary-100/60 dark:border-white/[0.06]",
        "shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.2)]",
        "backdrop-blur-sm",
        "transition-all duration-300",
        hovered && "shadow-[0_4px_16px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)] -translate-y-0.5",
        cat.borderColor,
      )}
      style={{ animation: `fadeInUp 0.45s ${SPRING} ${index * 70}ms both` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-lg", cat.bgColor)}>
        <Icon weight="duotone" className={cn("h-5 w-5", cat.color)} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[0.94rem] font-semibold text-primary-900 dark:text-primary-50 leading-tight">
              {cat.name}
            </h3>
            <p className="mt-0.5 text-[0.8rem] leading-relaxed text-primary-500 dark:text-primary-400 line-clamp-2">
              {cat.description}
            </p>
          </div>
          <CaretRight
            weight="bold"
            className={cn(
              "mt-0.5 h-4 w-4 shrink-0 text-primary-300 dark:text-primary-600 transition-transform duration-300",
              hovered && "translate-x-0.5 text-primary-400 dark:text-primary-500",
            )}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.75rem] text-primary-400 dark:text-primary-500">
          <span className="flex items-center gap-1">
            <ChatCircleDots weight="fill" className="h-3.5 w-3.5" />
            {cat.topicCount.toLocaleString()} topics
          </span>
          <span>{cat.postCount.toLocaleString()} posts</span>
          {cat.subcategoryCount > 0 && (
            <span className="rounded-full bg-primary-100/70 dark:bg-primary-800/30 px-2 py-0.5 text-[0.7rem] font-medium text-primary-600 dark:text-primary-400">
              {cat.subcategoryCount} subcategories
            </span>
          )}
        </div>

        <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-primary-50/60 dark:bg-white/[0.03] px-3 py-2 text-[0.78rem]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 dark:bg-emerald-500" style={{ animation: "pulse 2s ease infinite" }} />
          <span className="truncate text-primary-600 dark:text-primary-300 font-medium">{cat.latestTopic.title}</span>
          <span className="ml-auto shrink-0 text-primary-400 dark:text-primary-500">{cat.latestTopic.timestamp}</span>
        </div>
      </div>
    </div>
  );
}

function PinnedTopicRow({ topic, index }: { topic: PinnedTopic; index: number }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5",
        "bg-white/60 dark:bg-white/[0.03]",
        "border border-primary-100/40 dark:border-white/[0.05]",
        "hover:bg-primary-50/60 dark:hover:bg-white/[0.05] transition-colors duration-200",
        "cursor-pointer active:scale-[0.98]",
      )}
      style={{ animation: `fadeInUp 0.4s ${SPRING} ${index * 50}ms both` }}
    >
      <PushPin weight="fill" className="h-3.5 w-3.5 shrink-0 text-primary-400 dark:text-primary-500" />
      <span className="min-w-0 flex-1 truncate text-[0.82rem] font-medium text-primary-800 dark:text-primary-100">
        {topic.title}
      </span>
      <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[0.68rem] font-medium", topic.categoryColor)}>
        {topic.category}
      </span>
      <span className="shrink-0 text-[0.72rem] text-primary-400 dark:text-primary-500">{topic.replies} replies</span>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/60 dark:bg-white/[0.03] border border-primary-100/40 dark:border-white/[0.05] p-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 dark:bg-primary-900/30">
        <Icon weight="duotone" className="h-4 w-4 text-primary-500 dark:text-primary-400" />
      </div>
      <div>
        <p className="text-[0.95rem] font-bold text-primary-900 dark:text-primary-50">{value}</p>
        <p className="text-[0.7rem] text-primary-400 dark:text-primary-500">{label}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function ForumCategories() {
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(
    () =>
      CATEGORIES.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.description.toLowerCase().includes(search.toLowerCase()),
      ),
    [search],
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/40 via-white to-primary-50/20 dark:from-primary-950/60 dark:via-primary-950 dark:to-primary-950/80">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <h1 className="text-2xl font-bold tracking-tight text-primary-900 dark:text-primary-50 sm:text-3xl">
            Community Forums
          </h1>
          <p className="mt-1.5 text-[0.88rem] text-primary-500 dark:text-primary-400">
            Join the conversation, ask questions, and share knowledge
          </p>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Main column */}
          <div className="min-w-0 flex-1 space-y-6">
            {/* Search + New Topic */}
            <div
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animation: `fadeInUp 0.45s ${SPRING} 80ms both` }}
            >
              <div className="relative flex-1">
                <MagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-400 dark:text-primary-500" />
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={cn(
                    "w-full rounded-lg border border-primary-200/60 dark:border-white/[0.08] py-2.5 pl-10 pr-4 text-[0.84rem]",
                    "bg-white/80 dark:bg-white/[0.04] backdrop-blur-sm",
                    "text-primary-800 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500",
                    "outline-none ring-0 transition-all duration-200",
                    "focus:border-primary-300 dark:focus:border-primary-600 focus:shadow-[0_0_0_3px_rgba(var(--color-primary-200),0.3)] dark:focus:shadow-[0_0_0_3px_rgba(var(--color-primary-700),0.2)]",
                  )}
                />
              </div>
              <button
                type="button"
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-[0.84rem] font-semibold",
                  "bg-primary-600 dark:bg-primary-500 text-white",
                  "shadow-[0_1px_3px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]",
                  "hover:bg-primary-700 dark:hover:bg-primary-400 transition-all duration-200",
                  "active:scale-[0.98]",
                )}
              >
                <Plus weight="bold" className="h-4 w-4" />
                New Topic
              </button>
            </div>

            {/* Pinned */}
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">
                <PushPin weight="fill" className="h-3.5 w-3.5" />
                Pinned Topics
              </h2>
              <div className="space-y-2">
                {PINNED.map((t, i) => (
                  <PinnedTopicRow key={t.id} topic={t} index={i} />
                ))}
              </div>
            </div>

            {/* Categories */}
            <div>
              <h2 className="mb-3 text-[0.8rem] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">
                Categories
              </h2>
              <div className="space-y-3">
                {filtered.map((cat, i) => (
                  <CategoryCard key={cat.id} cat={cat} index={i} />
                ))}
                {filtered.length === 0 && (
                  <p className="py-8 text-center text-[0.85rem] text-primary-400 dark:text-primary-500">
                    No categories match your search
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside
            className="w-full shrink-0 space-y-4 lg:w-64"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 200ms both` }}
          >
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              <StatCard label="Total Topics" value="2,093" icon={ChatCircleDots} />
              <StatCard label="Total Posts" value="15,104" icon={BookOpen} />
              <StatCard label="Online Now" value="284" icon={Users} />
              <StatCard label="Trending" value="47" icon={Fire} />
            </div>

            <div className="rounded-xl border border-primary-100/40 dark:border-white/[0.05] bg-white/60 dark:bg-white/[0.03] p-4">
              <h3 className="mb-3 text-[0.78rem] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">
                Active Contributors
              </h3>
              <div className="space-y-2.5">
                {["Elena Vasquez", "Marcus Chen", "Anya Petrov", "Jordan Liu", "Sam Okafor"].map((name, i) => (
                  <div key={name} className="flex items-center gap-2.5" style={{ animation: `fadeInUp 0.4s ${SPRING} ${300 + i * 50}ms both` }}>
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-800/40 text-[0.65rem] font-bold text-primary-600 dark:text-primary-300">
                      {name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-[0.78rem] font-medium text-primary-800 dark:text-primary-100 leading-tight">{name}</p>
                      <p className="text-[0.68rem] text-primary-400 dark:text-primary-500">{[42, 38, 31, 27, 24][i]} posts this week</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
