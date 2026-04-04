"use client";

import * as React from "react";
import {
  UserCircle,
  ChatCircleDots,
  Article,
  CheckCircle,
  Star,
  Trophy,
  Lightning,
  Heart,
  Target,
  Shield,
  Fire,
  Handshake,
  BookmarkSimple,
  UserPlus,
  EnvelopeSimple,
  ArrowFatUp,
  CalendarBlank,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface UserProfile {
  name: string;
  avatar: string;
  role: "Admin" | "Moderator" | "Member";
  joinDate: string;
  bio: string;
  stats: { posts: number; topics: number; solutions: number; reputation: number };
  level: { name: string; current: number; next: number };
}

interface ActivityItem {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  categoryColor: string;
  date: string;
  upvotes: number;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  earned: boolean;
}

type TabId = "posts" | "topics" | "solutions" | "bookmarks";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes progressFill{0%{width:0}100%{width:var(--fill-width)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const USER: UserProfile = {
  name: "Elena Vasquez",
  avatar: "EV",
  role: "Admin",
  joinDate: "January 2024",
  bio: "Full-stack engineer passionate about distributed systems, developer tooling, and building resilient architectures. Moderating the dev channels and helping newcomers get started.",
  stats: { posts: 847, topics: 123, solutions: 67, reputation: 4280 },
  level: { name: "Expert", current: 4280, next: 5000 },
};

const ACTIVITY_DATA: Record<TabId, ActivityItem[]> = {
  posts: [
    { id: "a1", title: "Circuit breaker pattern for webhook retries", excerpt: "Add a circuit breaker on top of the retries. If a specific endpoint fails consistently, pause delivery entirely and notify the consumer.", category: "Development", categoryColor: "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/40 dark:text-tertiary-300", date: "5h ago", upvotes: 22 },
    { id: "a2", title: "Component spacing audit results", excerpt: "After reviewing 47 components, the spacing inconsistencies cluster around card padding and section margins. Here is the proposed token map.", category: "Design", categoryColor: "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300", date: "1d ago", upvotes: 18 },
    { id: "a3", title: "Neon connection pooling best practices", excerpt: "The key insight is setting the pool size based on your serverless function concurrency, not your expected traffic. Each function instance needs its own connection.", category: "Development", categoryColor: "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/40 dark:text-tertiary-300", date: "2d ago", upvotes: 31 },
    { id: "a4", title: "Dark mode contrast ratios in data tables", excerpt: "Several cells in the dense table variant fail WCAG AA. The fix is switching from 400-weight to 300-weight text colors on dark backgrounds.", category: "Design", categoryColor: "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300", date: "3d ago", upvotes: 12 },
  ],
  topics: [
    { id: "t1", title: "Best practices for webhook retry logic", excerpt: "Sharing our approach to exponential backoff with jitter and dead letter queues for failed events.", category: "Development", categoryColor: "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/40 dark:text-tertiary-300", date: "6h ago", upvotes: 34 },
    { id: "t2", title: "RFC: Unified error boundary component", excerpt: "Proposing a single error boundary that handles both server and client errors with fallback UI variants.", category: "Development", categoryColor: "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/40 dark:text-tertiary-300", date: "4d ago", upvotes: 28 },
    { id: "t3", title: "Community guidelines update — feedback wanted", excerpt: "Drafting updated guidelines to cover AI-assisted content, code sharing etiquette, and cross-posting policies.", category: "Announcements", categoryColor: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300", date: "1w ago", upvotes: 45 },
  ],
  solutions: [
    { id: "s1", title: "Fix: Prisma connection timeout in serverless", excerpt: "Set connection_limit=1 in the URL and use PrismaClient with global singleton pattern to prevent exhausting the pool.", category: "Development", categoryColor: "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/40 dark:text-tertiary-300", date: "2d ago", upvotes: 41 },
    { id: "s2", title: "Safari flexbox gap workaround", excerpt: "Safari 14 does not support gap in flexbox. Use a negative margin on the container and positive margin on children as a reliable fallback.", category: "Design", categoryColor: "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300", date: "5d ago", upvotes: 19 },
  ],
  bookmarks: [
    { id: "b1", title: "Roadmap Q2 2026 — what we are building next", excerpt: "Detailed breakdown of upcoming features, timeline estimates, and community-requested items making it into the next release.", category: "Announcements", categoryColor: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300", date: "3d ago", upvotes: 156 },
    { id: "b2", title: "Advanced Tailwind patterns for design systems", excerpt: "Collection of patterns including CVA integration, dynamic themes, and component variant architectures.", category: "Design", categoryColor: "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300", date: "1w ago", upvotes: 89 },
  ],
};

const BADGES: Badge[] = [
  { id: "b1", name: "First Post", description: "Published your first forum post", icon: ChatCircleDots, color: "text-primary-500", bgColor: "bg-primary-50 dark:bg-primary-900/30", earned: true },
  { id: "b2", name: "Problem Solver", description: "Had 10 answers accepted as solutions", icon: CheckCircle, color: "text-emerald-500", bgColor: "bg-emerald-50 dark:bg-emerald-900/20", earned: true },
  { id: "b3", name: "Trailblazer", description: "Created 50 discussion topics", icon: Lightning, color: "text-amber-500", bgColor: "bg-amber-50 dark:bg-amber-900/20", earned: true },
  { id: "b4", name: "Helpful Hand", description: "Received 100 upvotes on replies", icon: Heart, color: "text-rose-500", bgColor: "bg-rose-50 dark:bg-rose-900/20", earned: true },
  { id: "b5", name: "Sharpshooter", description: "50 solutions accepted in a row", icon: Target, color: "text-secondary-500", bgColor: "bg-secondary-50 dark:bg-secondary-900/20", earned: true },
  { id: "b6", name: "Guardian", description: "Moderated 200 community reports", icon: Shield, color: "text-tertiary-500", bgColor: "bg-tertiary-50 dark:bg-tertiary-900/20", earned: true },
  { id: "b7", name: "On Fire", description: "Posted every day for 30 days", icon: Fire, color: "text-orange-500", bgColor: "bg-orange-50 dark:bg-orange-900/20", earned: true },
  { id: "b8", name: "Mentor", description: "Helped 50 new members get started", icon: Handshake, color: "text-primary-500", bgColor: "bg-primary-50 dark:bg-primary-900/30", earned: false },
];

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "posts", label: "Posts", icon: ChatCircleDots },
  { id: "topics", label: "Topics", icon: Article },
  { id: "solutions", label: "Solutions", icon: CheckCircle },
  { id: "bookmarks", label: "Bookmarks", icon: BookmarkSimple },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function StatBlock({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ElementType }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg bg-white/60 dark:bg-white/[0.03] border border-primary-100/40 dark:border-white/[0.05] p-3 sm:p-4">
      <Icon weight="duotone" className="h-5 w-5 text-primary-400 dark:text-primary-500 mb-0.5" />
      <span className="text-lg font-bold text-primary-900 dark:text-primary-50 tabular-nums">
        {typeof value === "number" ? value.toLocaleString() : value}
      </span>
      <span className="text-[0.7rem] text-primary-400 dark:text-primary-500 font-medium">{label}</span>
    </div>
  );
}

function ActivityRow({ item, index }: { item: ActivityItem; index: number }) {
  return (
    <div
      className={cn(
        "group flex gap-3 rounded-lg p-3",
        "bg-white/50 dark:bg-white/[0.02]",
        "border border-primary-100/30 dark:border-white/[0.04]",
        "hover:bg-primary-50/50 dark:hover:bg-white/[0.04] transition-all duration-200",
        "cursor-pointer active:scale-[0.98]",
      )}
      style={{ animation: `fadeInUp 0.4s ${SPRING} ${index * 60}ms both` }}
    >
      <div className="flex shrink-0 flex-col items-center gap-0.5 pt-0.5">
        <ArrowFatUp weight="fill" className="h-3.5 w-3.5 text-primary-300 dark:text-primary-600" />
        <span className="text-[0.75rem] font-bold tabular-nums text-primary-500 dark:text-primary-400">{item.upvotes}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-[0.82rem] font-semibold text-primary-800 dark:text-primary-100 leading-tight group-hover:text-primary-900 dark:group-hover:text-white transition-colors line-clamp-1">
            {item.title}
          </h4>
          <span className="shrink-0 text-[0.7rem] text-primary-400 dark:text-primary-500">{item.date}</span>
        </div>
        <p className="mt-0.5 text-[0.78rem] text-primary-500 dark:text-primary-400 line-clamp-2 leading-relaxed">
          {item.excerpt}
        </p>
        <span className={cn("mt-1.5 inline-block rounded-full px-2 py-0.5 text-[0.65rem] font-medium", item.categoryColor)}>
          {item.category}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function ForumProfile() {
  const [activeTab, setActiveTab] = React.useState<TabId>("posts");
  const [isFollowing, setIsFollowing] = React.useState(false);

  const progressPct = Math.round((USER.level.current / USER.level.next) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/40 via-white to-primary-50/20 dark:from-primary-950/60 dark:via-primary-950 dark:to-primary-950/80">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Profile header */}
        <div
          className={cn(
            "rounded-xl border p-5 sm:p-6",
            "bg-white/70 dark:bg-white/[0.04] backdrop-blur-sm",
            "border-primary-100/60 dark:border-white/[0.06]",
            "shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.2)]",
          )}
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            {/* Avatar */}
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary-100 dark:bg-primary-800/40 text-2xl font-bold text-primary-600 dark:text-primary-300">
              {USER.avatar}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-xl font-bold text-primary-900 dark:text-primary-50">
                      {USER.name}
                    </h1>
                    <span className={cn(
                      "rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold",
                      USER.role === "Admin"
                        ? "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300"
                        : "bg-primary-100/60 text-primary-600 dark:bg-white/[0.06] dark:text-primary-400",
                    )}>
                      {USER.role}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[0.78rem] text-primary-400 dark:text-primary-500">
                    <CalendarBlank weight="fill" className="h-3.5 w-3.5" />
                    Joined {USER.joinDate}
                  </div>
                  <p className="mt-2.5 max-w-xl text-[0.84rem] leading-relaxed text-primary-600 dark:text-primary-300">
                    {USER.bio}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsFollowing(!isFollowing)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-4 py-2 text-[0.82rem] font-semibold transition-all duration-200 active:scale-[0.98]",
                      isFollowing
                        ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-700"
                        : "bg-primary-600 dark:bg-primary-500 text-white shadow-[0_1px_3px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.1)] hover:bg-primary-700 dark:hover:bg-primary-400",
                    )}
                  >
                    <UserPlus weight="bold" className="h-4 w-4" />
                    {isFollowing ? "Following" : "Follow"}
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-4 py-2 text-[0.82rem] font-semibold",
                      "border-primary-200 dark:border-white/[0.08] text-primary-700 dark:text-primary-200",
                      "hover:bg-primary-50 dark:hover:bg-white/[0.05] transition-all duration-200 active:scale-[0.98]",
                    )}
                  >
                    <EnvelopeSimple weight="bold" className="h-4 w-4" />
                    Message
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
          style={{ animation: `fadeInUp 0.45s ${SPRING} 100ms both` }}
        >
          <StatBlock label="Posts" value={USER.stats.posts} icon={ChatCircleDots} />
          <StatBlock label="Topics" value={USER.stats.topics} icon={Article} />
          <StatBlock label="Solutions" value={USER.stats.solutions} icon={CheckCircle} />
          <StatBlock label="Reputation" value={USER.stats.reputation} icon={Star} />
        </div>

        {/* Reputation progress */}
        <div
          className={cn(
            "mt-4 rounded-xl border p-4",
            "bg-white/70 dark:bg-white/[0.04] backdrop-blur-sm",
            "border-primary-100/60 dark:border-white/[0.06]",
          )}
          style={{ animation: `fadeInUp 0.45s ${SPRING} 160ms both` }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Trophy weight="duotone" className="h-4.5 w-4.5 text-amber-500" />
              <span className="text-[0.82rem] font-semibold text-primary-800 dark:text-primary-100">
                {USER.level.name} Level
              </span>
            </div>
            <span className="text-[0.75rem] text-primary-400 dark:text-primary-500 tabular-nums">
              {USER.level.current.toLocaleString()} / {USER.level.next.toLocaleString()} XP
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-primary-100 dark:bg-primary-800/30">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-400 dark:from-primary-400 dark:to-primary-300"
              style={
                {
                  "--fill-width": `${progressPct}%`,
                  width: `${progressPct}%`,
                  animation: `progressFill 1s ${SPRING} 400ms both`,
                } as React.CSSProperties
              }
            />
          </div>
          <p className="mt-1.5 text-[0.72rem] text-primary-400 dark:text-primary-500">
            {(USER.level.next - USER.level.current).toLocaleString()} XP to next level
          </p>
        </div>

        {/* Activity tabs */}
        <div className="mt-6" style={{ animation: `fadeInUp 0.45s ${SPRING} 220ms both` }}>
          <div className="flex gap-1 rounded-lg border border-primary-100/40 dark:border-white/[0.05] bg-primary-50/50 dark:bg-white/[0.02] p-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[0.78rem] font-medium transition-all duration-200",
                    isActive
                      ? "bg-white dark:bg-white/[0.08] text-primary-800 dark:text-primary-100 shadow-sm"
                      : "text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-300",
                  )}
                >
                  <Icon weight={isActive ? "fill" : "regular"} className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className={cn(
                    "ml-1 rounded-full px-1.5 py-0.5 text-[0.65rem] tabular-nums",
                    isActive
                      ? "bg-primary-100 dark:bg-primary-800/40 text-primary-600 dark:text-primary-300"
                      : "bg-primary-100/50 dark:bg-white/[0.04] text-primary-400 dark:text-primary-500",
                  )}>
                    {ACTIVITY_DATA[tab.id].length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Activity list */}
          <div className="mt-4 space-y-2">
            {ACTIVITY_DATA[activeTab].map((item, i) => (
              <ActivityRow key={item.id} item={item} index={i} />
            ))}
          </div>
        </div>

        {/* Badges grid */}
        <div className="mt-6" style={{ animation: `fadeInUp 0.45s ${SPRING} 280ms both` }}>
          <h2 className="mb-3 text-[0.8rem] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">
            Badges & Achievements
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BADGES.map((badge, i) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.id}
                  className={cn(
                    "group rounded-xl border p-3 text-center transition-all duration-200",
                    "cursor-pointer active:scale-[0.98]",
                    badge.earned
                      ? "bg-white/60 dark:bg-white/[0.03] border-primary-100/40 dark:border-white/[0.05] hover:shadow-[0_4px_12px_rgba(0,0,0,0.04)] dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
                      : "bg-primary-50/30 dark:bg-white/[0.01] border-primary-100/20 dark:border-white/[0.03] opacity-50",
                  )}
                  style={{ animation: `scaleIn 0.4s ${SPRING} ${300 + i * 50}ms both` }}
                >
                  <div className={cn("mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg", badge.bgColor)}>
                    <Icon weight="duotone" className={cn("h-5 w-5", badge.color)} />
                  </div>
                  <h4 className="text-[0.78rem] font-semibold text-primary-800 dark:text-primary-100 leading-tight">
                    {badge.name}
                  </h4>
                  <p className="mt-0.5 text-[0.68rem] text-primary-400 dark:text-primary-500 leading-snug">
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
