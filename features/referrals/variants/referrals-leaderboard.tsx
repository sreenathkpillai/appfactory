"use client";

import * as React from "react";
import {
  Trophy,
  Medal,
  Fire,
  Star,
  Crown,
  Lightning,
  ArrowUp,
  Gift,
  User,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ReferralsLeaderboardProps {
  appName?: string;
}

type Tier = "bronze" | "silver" | "gold" | "platinum";
type TimeRange = "monthly" | "all-time";

interface LeaderboardEntry {
  rank: number;
  name: string;
  avatar: string;
  referrals: number;
  conversions: number;
  earnings: number;
  streak: number;
  tier: Tier;
  isCurrentUser?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.85)}100%{opacity:1;transform:scale(1)}}
@keyframes podiumRise{0%{transform:translateY(40px);opacity:0}100%{transform:translateY(0);opacity:1}}
@keyframes flicker{0%,100%{opacity:1}50%{opacity:.7}}
@keyframes progressFill{0%{width:0}100%{width:var(--target-width)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const TIER_CONFIG: Record<Tier, { label: string; bg: string; text: string; border: string; icon: typeof Medal }> = {
  bronze: {
    label: "Bronze",
    bg: "bg-[#cd7f32]/10 dark:bg-[#cd7f32]/20",
    text: "text-[#a0522d] dark:text-[#daa06d]",
    border: "border-[#cd7f32]/30",
    icon: Medal,
  },
  silver: {
    label: "Silver",
    bg: "bg-primary-200/50 dark:bg-primary-700/30",
    text: "text-primary-600 dark:text-primary-300",
    border: "border-primary-300",
    icon: Medal,
  },
  gold: {
    label: "Gold",
    bg: "bg-[#ffd700]/10 dark:bg-[#ffd700]/15",
    text: "text-[#b8860b] dark:text-[#ffd700]",
    border: "border-[#ffd700]/30",
    icon: Trophy,
  },
  platinum: {
    label: "Platinum",
    bg: "bg-secondary-100/50 dark:bg-secondary-900/30",
    text: "text-secondary-700 dark:text-secondary-300",
    border: "border-secondary-300 dark:border-secondary-700",
    icon: Crown,
  },
};

const LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Sarah Mitchell", avatar: "SM", referrals: 89, conversions: 67, earnings: 1340, streak: 8, tier: "platinum" },
  { rank: 2, name: "David Kim", avatar: "DK", referrals: 72, conversions: 54, earnings: 1080, streak: 6, tier: "platinum" },
  { rank: 3, name: "Priya Sharma", avatar: "PS", referrals: 58, conversions: 41, earnings: 820, streak: 5, tier: "gold" },
  { rank: 4, name: "Marcus Johnson", avatar: "MJ", referrals: 45, conversions: 33, earnings: 660, streak: 4, tier: "gold" },
  { rank: 5, name: "Elena Rodriguez", avatar: "ER", referrals: 38, conversions: 26, earnings: 520, streak: 3, tier: "silver" },
  { rank: 6, name: "You", avatar: "YO", referrals: 23, conversions: 15, earnings: 300, streak: 2, tier: "silver", isCurrentUser: true },
  { rank: 7, name: "James Chen", avatar: "JC", referrals: 19, conversions: 12, earnings: 240, streak: 2, tier: "bronze" },
  { rank: 8, name: "Aisha Okonkwo", avatar: "AO", referrals: 14, conversions: 9, earnings: 180, streak: 1, tier: "bronze" },
  { rank: 9, name: "Tom Baker", avatar: "TB", referrals: 11, conversions: 7, earnings: 140, streak: 0, tier: "bronze" },
  { rank: 10, name: "Lisa Park", avatar: "LP", referrals: 8, conversions: 5, earnings: 100, streak: 0, tier: "bronze" },
];

const TIER_THRESHOLDS = [
  { tier: "bronze" as Tier, min: 0, label: "Bronze" },
  { tier: "silver" as Tier, min: 15, label: "Silver" },
  { tier: "gold" as Tier, min: 40, label: "Gold" },
  { tier: "platinum" as Tier, min: 60, label: "Platinum" },
];

const MILESTONES = [
  { count: 5, reward: "Free month", icon: Gift },
  { count: 10, reward: "Premium upgrade", icon: Star },
  { count: 25, reward: "$50 credit", icon: Lightning },
  { count: 50, reward: "Lifetime discount", icon: Crown },
];

const CURRENT_USER = LEADERBOARD.find((e) => e.isCurrentUser)!;
const CURRENT_TIER_IDX = TIER_THRESHOLDS.findIndex((t) => t.tier === CURRENT_USER.tier);
const NEXT_TIER = TIER_THRESHOLDS[CURRENT_TIER_IDX + 1];

/* ------------------------------------------------------------------ */
/*  Podium                                                             */
/* ------------------------------------------------------------------ */

function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  const order = [entries[1], entries[0], entries[2]];
  const heights = [96, 128, 80];
  const delays = [0.3, 0.15, 0.45];

  return (
    <div className="flex items-end justify-center gap-3 sm:gap-5 pt-8 pb-2">
      {order.map((entry, i) => {
        if (!entry) return null;
        const tierCfg = TIER_CONFIG[entry.tier];
        const isFirst = entry.rank === 1;
        return (
          <div
            key={entry.rank}
            className="flex flex-col items-center"
            style={{ animation: `podiumRise 0.6s ${SPRING} ${delays[i]}s both` }}
          >
            {isFirst && <Crown size={24} weight="fill" className="text-[#ffd700] mb-1" />}
            <div className={cn(
              "w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-sm font-semibold ring-2 ring-offset-2 ring-offset-white dark:ring-offset-primary-900 mb-2",
              isFirst
                ? "bg-[#ffd700]/20 text-[#b8860b] dark:text-[#ffd700] ring-[#ffd700]/50"
                : entry.rank === 2
                  ? "bg-primary-200 dark:bg-primary-700 text-primary-600 dark:text-primary-300 ring-primary-300 dark:ring-primary-600"
                  : "bg-[#cd7f32]/15 text-[#a0522d] dark:text-[#daa06d] ring-[#cd7f32]/40"
            )}>
              {entry.avatar}
            </div>
            <p className="text-xs font-medium text-primary-900 dark:text-primary-100 text-center mb-0.5 max-w-[80px] truncate">{entry.name}</p>
            <p className="text-xs text-primary-500 dark:text-primary-400 mb-2">{entry.referrals} referrals</p>
            <div
              className={cn(
                "w-16 sm:w-20 rounded-t-lg",
                isFirst
                  ? "bg-gradient-to-t from-[#ffd700]/30 to-[#ffd700]/10 dark:from-[#ffd700]/20 dark:to-[#ffd700]/5"
                  : entry.rank === 2
                    ? "bg-gradient-to-t from-primary-200 to-primary-100 dark:from-primary-700 dark:to-primary-800"
                    : "bg-gradient-to-t from-[#cd7f32]/20 to-[#cd7f32]/10 dark:from-[#cd7f32]/15 dark:to-[#cd7f32]/5"
              )}
              style={{ height: `${heights[i]}px` }}
            >
              <div className="flex items-center justify-center h-8 text-sm font-bold text-primary-700 dark:text-primary-200">
                #{entry.rank}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ReferralsLeaderboard({ appName = "Leaderboard" }: ReferralsLeaderboardProps) {
  const [timeRange, setTimeRange] = React.useState<TimeRange>("monthly");

  const progressPct = NEXT_TIER
    ? ((CURRENT_USER.referrals - TIER_THRESHOLDS[CURRENT_TIER_IDX].min) / (NEXT_TIER.min - TIER_THRESHOLDS[CURRENT_TIER_IDX].min)) * 100
    : 100;

  return (
    <div data-testid="referrals-page" className="min-h-screen bg-primary-50 dark:bg-primary-950 p-4 sm:p-6 lg:p-8">
      <style>{KF}</style>

      {/* Header + Toggle */}
      <div
        className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">{appName}</h1>
          <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">See how you stack up against other referrers.</p>
        </div>
        <div className="flex items-center rounded-lg bg-primary-100 dark:bg-primary-800 p-1">
          {(["monthly", "all-time"] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.98]",
                timeRange === range
                  ? "bg-white dark:bg-primary-700 text-primary-900 dark:text-primary-100 shadow-sm"
                  : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
              )}
            >
              {range === "monthly" ? "Monthly" : "All Time"}
            </button>
          ))}
        </div>
      </div>

      {/* Podium */}
      <div
        className="mb-6 rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-4 sm:p-6 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
        style={{ animation: `fadeInUp 0.55s ${SPRING} both` }}
      >
        <Podium entries={LEADERBOARD.slice(0, 3)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rankings Table */}
        <div className="lg:col-span-2">
          <div
            className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50 overflow-hidden"
            style={{ animation: `fadeInUp 0.6s ${SPRING} both` }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-primary-100 dark:border-primary-800 text-left">
                    <th className="px-4 py-3 text-xs font-medium text-primary-500 dark:text-primary-400 w-12">#</th>
                    <th className="px-4 py-3 text-xs font-medium text-primary-500 dark:text-primary-400">Name</th>
                    <th className="px-4 py-3 text-xs font-medium text-primary-500 dark:text-primary-400 hidden sm:table-cell">Referrals</th>
                    <th className="px-4 py-3 text-xs font-medium text-primary-500 dark:text-primary-400 hidden md:table-cell">Conversions</th>
                    <th className="px-4 py-3 text-xs font-medium text-primary-500 dark:text-primary-400 hidden lg:table-cell">Earnings</th>
                    <th className="px-4 py-3 text-xs font-medium text-primary-500 dark:text-primary-400">Tier</th>
                    <th className="px-4 py-3 text-xs font-medium text-primary-500 dark:text-primary-400 w-16">Streak</th>
                  </tr>
                </thead>
                <tbody>
                  {LEADERBOARD.map((entry, i) => {
                    const tierCfg = TIER_CONFIG[entry.tier];
                    const TierIcon = tierCfg.icon;
                    return (
                      <tr
                        key={entry.rank}
                        className={cn(
                          "border-b border-primary-50 dark:border-primary-800/50 last:border-0 transition-colors",
                          entry.isCurrentUser
                            ? "bg-secondary-50/50 dark:bg-secondary-900/10 ring-1 ring-inset ring-secondary-200 dark:ring-secondary-800"
                            : "hover:bg-primary-50/50 dark:hover:bg-primary-800/30"
                        )}
                        style={{ animation: `fadeInUp 0.35s ${SPRING} ${0.04 * i}s both` }}
                      >
                        <td className="px-4 py-3 font-mono text-xs text-primary-500 dark:text-primary-400">{entry.rank}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium",
                              entry.isCurrentUser
                                ? "bg-secondary-100 dark:bg-secondary-900/40 text-secondary-700 dark:text-secondary-300"
                                : "bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-300"
                            )}>
                              {entry.avatar}
                            </div>
                            <div>
                              <span className="font-medium text-primary-900 dark:text-primary-100">{entry.name}</span>
                              {entry.isCurrentUser && (
                                <span className="ml-1.5 inline-flex items-center rounded-full bg-secondary-100 dark:bg-secondary-900/40 px-2 py-0.5 text-[10px] font-medium text-secondary-700 dark:text-secondary-300">
                                  You
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium text-primary-900 dark:text-primary-100 hidden sm:table-cell">{entry.referrals}</td>
                        <td className="px-4 py-3 text-primary-600 dark:text-primary-300 hidden md:table-cell">{entry.conversions}</td>
                        <td className="px-4 py-3 text-primary-600 dark:text-primary-300 hidden lg:table-cell">${entry.earnings}</td>
                        <td className="px-4 py-3">
                          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", tierCfg.bg, tierCfg.text)}>
                            <TierIcon size={12} weight="fill" />
                            {tierCfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {entry.streak > 0 ? (
                            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#e25822] dark:text-[#ff7f50]">
                              <Fire size={14} weight="fill" style={entry.streak >= 5 ? { animation: "flicker 1.2s ease infinite" } : undefined} />
                              {entry.streak}
                            </span>
                          ) : (
                            <span className="text-xs text-primary-300 dark:text-primary-600">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5">
          {/* Tier Progress */}
          <div
            className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
            style={{ animation: `fadeInUp 0.6s ${SPRING} both` }}
          >
            <h3 className="text-sm font-medium text-primary-900 dark:text-primary-100 mb-3">Your Tier Progress</h3>
            <div className="flex items-center gap-2 mb-3">
              {(() => {
                const cfg = TIER_CONFIG[CURRENT_USER.tier];
                const Icon = cfg.icon;
                return (
                  <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium", cfg.bg, cfg.text)}>
                    <Icon size={16} weight="fill" />
                    {cfg.label}
                  </span>
                );
              })()}
              {NEXT_TIER && (
                <>
                  <ArrowUp size={14} className="text-primary-400 dark:text-primary-500 rotate-90" />
                  <span className={cn("text-xs font-medium", TIER_CONFIG[NEXT_TIER.tier].text)}>
                    {NEXT_TIER.label}
                  </span>
                </>
              )}
            </div>
            {NEXT_TIER && (
              <>
                <div className="h-2.5 w-full rounded-full bg-primary-100 dark:bg-primary-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-secondary-400 to-tertiary-400 transition-all duration-700"
                    style={{ "--target-width": `${Math.min(progressPct, 100)}%`, width: `${Math.min(progressPct, 100)}%` } as React.CSSProperties}
                  />
                </div>
                <p className="mt-2 text-xs text-primary-500 dark:text-primary-400">
                  {NEXT_TIER.min - CURRENT_USER.referrals} more referrals to {NEXT_TIER.label}
                </p>
              </>
            )}
          </div>

          {/* Reward Milestones */}
          <div
            className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
            style={{ animation: `fadeInUp 0.65s ${SPRING} both` }}
          >
            <h3 className="text-sm font-medium text-primary-900 dark:text-primary-100 mb-3">Reward Milestones</h3>
            <ul className="space-y-3">
              {MILESTONES.map((milestone, i) => {
                const reached = CURRENT_USER.referrals >= milestone.count;
                const MilestoneIcon = milestone.icon;
                return (
                  <li
                    key={milestone.count}
                    className="flex items-center gap-3"
                    style={{ animation: `fadeInUp 0.35s ${SPRING} ${0.06 * i}s both` }}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                      reached
                        ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-600 dark:text-tertiary-400"
                        : "bg-primary-100 dark:bg-primary-800 text-primary-400 dark:text-primary-500"
                    )}>
                      <MilestoneIcon size={16} weight={reached ? "fill" : "regular"} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-sm font-medium",
                        reached ? "text-primary-900 dark:text-primary-100" : "text-primary-500 dark:text-primary-400"
                      )}>
                        {milestone.reward}
                      </p>
                      <p className="text-xs text-primary-400 dark:text-primary-500">{milestone.count} referrals</p>
                    </div>
                    {reached && (
                      <span className="text-xs font-medium text-tertiary-600 dark:text-tertiary-400">Earned</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
