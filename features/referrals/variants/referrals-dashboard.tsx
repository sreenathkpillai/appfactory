"use client";

import * as React from "react";
import {
  Copy,
  Check,
  TwitterLogo,
  EnvelopeSimple,
  LinkedinLogo,
  Users,
  CurrencyDollar,
  ArrowRight,
  TrendUp,
  Clock,
  ArrowSquareOut,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ReferralsDashboardProps {
  appName?: string;
}

type ReferralStatus = "invited" | "signed-up" | "converted";

interface Referral {
  name: string;
  email: string;
  status: ReferralStatus;
  date: string;
  reward: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes growBar{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}
@keyframes funnelGrow{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.6}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const REFERRAL_CODE = "REF-4X7K9M2";
const REFERRAL_LINK = "https://app.example.com/join?ref=REF-4X7K9M2";

const STATS = [
  { label: "Total Referrals", value: 47, icon: Users, color: "primary" },
  { label: "Conversions", value: 23, icon: TrendUp, color: "secondary" },
  { label: "Earnings", value: 460, prefix: "$", icon: CurrencyDollar, color: "tertiary" },
  { label: "Pending", value: 12, icon: Clock, color: "primary" },
] as const;

const FUNNEL = [
  { label: "Invited", count: 47, pct: 100, color: "var(--color-primary-500)" },
  { label: "Signed Up", count: 31, pct: 66, color: "var(--color-secondary-500)" },
  { label: "Converted", count: 23, pct: 49, color: "var(--color-tertiary-500)" },
];

const REFERRALS: Referral[] = [
  { name: "Maya Chen", email: "maya@example.com", status: "converted", date: "Mar 28", reward: "$20" },
  { name: "James Park", email: "james@example.com", status: "signed-up", date: "Mar 30", reward: "Pending" },
  { name: "Aisha Okonkwo", email: "aisha@example.com", status: "invited", date: "Apr 1", reward: "—" },
  { name: "Luca Moretti", email: "luca@example.com", status: "converted", date: "Mar 25", reward: "$20" },
  { name: "Sofia Reyes", email: "sofia@example.com", status: "signed-up", date: "Apr 2", reward: "Pending" },
];

const EARNINGS_MONTHS = [
  { month: "Nov", amount: 60 },
  { month: "Dec", amount: 100 },
  { month: "Jan", amount: 40 },
  { month: "Feb", amount: 120 },
  { month: "Mar", amount: 80 },
  { month: "Apr", amount: 60 },
];

const PAYOUT_THRESHOLD = 500;
const CURRENT_EARNINGS = 460;

const STATUS_CONFIG: Record<ReferralStatus, { label: string; bg: string; text: string }> = {
  invited: { label: "Invited", bg: "bg-primary-100 dark:bg-primary-900/40", text: "text-primary-700 dark:text-primary-300" },
  "signed-up": { label: "Signed Up", bg: "bg-secondary-100 dark:bg-secondary-900/40", text: "text-secondary-700 dark:text-secondary-300" },
  converted: { label: "Converted", bg: "bg-tertiary-100 dark:bg-tertiary-900/40", text: "text-tertiary-700 dark:text-tertiary-300" },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ReferralsDashboard({ appName = "Referrals" }: ReferralsDashboardProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = React.useCallback(() => {
    navigator.clipboard.writeText(REFERRAL_LINK).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const maxEarning = Math.max(...EARNINGS_MONTHS.map((m) => m.amount));

  return (
    <div data-testid="referrals-page" className="min-h-screen bg-primary-50 dark:bg-primary-950 p-4 sm:p-6 lg:p-8">
      <style>{KF}</style>

      {/* Header */}
      <div
        className="mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">{appName}</h1>
        <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">Track your referrals, earnings, and share your link.</p>
      </div>

      {/* Referral Link Card */}
      <div
        className="mb-6 rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
        style={{ animation: `fadeInUp 0.55s ${SPRING} both` }}
      >
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400">Your Referral Link</p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 rounded-lg bg-primary-50 dark:bg-primary-800 px-4 py-2.5 font-mono text-sm text-primary-700 dark:text-primary-200 truncate">
            {REFERRAL_LINK}
          </div>
          <button
            onClick={handleCopy}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200",
              "active:scale-[0.98]",
              copied
                ? "bg-tertiary-500 text-white"
                : "bg-primary-900 dark:bg-primary-100 text-white dark:text-primary-900 hover:bg-primary-800 dark:hover:bg-primary-200"
            )}
          >
            {copied ? <Check size={16} weight="bold" /> : <Copy size={16} />}
            {copied ? "Copied!" : "Copy Link"}
          </button>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <span className="text-xs text-primary-400 dark:text-primary-500 mr-1">Share:</span>
          {[
            { Icon: TwitterLogo, label: "Twitter" },
            { Icon: EnvelopeSimple, label: "Email" },
            { Icon: LinkedinLogo, label: "LinkedIn" },
          ].map(({ Icon, label }) => (
            <button
              key={label}
              aria-label={`Share on ${label}`}
              className="rounded-lg p-2 text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800 hover:text-primary-700 dark:hover:text-primary-200 transition-colors active:scale-[0.98]"
            >
              <Icon size={18} />
            </button>
          ))}
          <span className="ml-2 rounded bg-primary-100 dark:bg-primary-800 px-2 py-0.5 font-mono text-xs text-primary-600 dark:text-primary-300">
            {REFERRAL_CODE}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat, i) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-4 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50 transition-shadow hover:shadow-md"
            style={{ animation: `fadeInUp 0.5s ${SPRING} ${0.1 * i}s both` }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-primary-500 dark:text-primary-400">{stat.label}</span>
              <stat.icon size={18} className={`text-${stat.color}-500`} />
            </div>
            <p className="text-2xl font-semibold text-primary-900 dark:text-primary-50">
              {stat.prefix ?? ""}{stat.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Funnel + Earnings Row */}
      <div className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Funnel */}
        <div
          className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
          style={{ animation: `fadeInUp 0.6s ${SPRING} both` }}
        >
          <h2 className="mb-4 text-sm font-medium text-primary-900 dark:text-primary-100">Referral Funnel</h2>
          <svg viewBox="0 0 400 120" className="w-full" role="img" aria-label="Referral funnel">
            {FUNNEL.map((stage, i) => {
              const y = i * 40;
              const width = (stage.pct / 100) * 360;
              return (
                <g key={stage.label}>
                  <rect
                    x="0" y={y + 4} width={width} height={28} rx="6"
                    fill={stage.color} opacity={0.85}
                    style={{ transformOrigin: "left", animation: `funnelGrow 0.6s ${SPRING} ${0.15 * i}s both` }}
                  />
                  <text x={width + 8} y={y + 22} className="text-[11px] fill-primary-600 dark:fill-primary-300" fontFamily="system-ui">
                    {stage.label} ({stage.count})
                  </text>
                  {i < FUNNEL.length - 1 && (
                    <g transform={`translate(${width / 2}, ${y + 34})`}>
                      <ArrowRight size={12} className="fill-primary-300 dark:fill-primary-600" />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Earnings Chart */}
        <div
          className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
          style={{ animation: `fadeInUp 0.65s ${SPRING} both` }}
        >
          <h2 className="mb-4 text-sm font-medium text-primary-900 dark:text-primary-100">Earnings (6 months)</h2>
          <svg viewBox="0 0 300 140" className="w-full" role="img" aria-label="Earnings bar chart">
            {EARNINGS_MONTHS.map((m, i) => {
              const barH = (m.amount / maxEarning) * 100;
              const x = i * 50 + 10;
              return (
                <g key={m.month}>
                  <rect
                    x={x} y={110 - barH} width={32} height={barH} rx="4"
                    className="fill-secondary-400 dark:fill-secondary-500"
                    style={{ transformOrigin: `${x + 16}px 110px`, animation: `growBar 0.5s ${SPRING} ${0.08 * i}s both` }}
                  />
                  <text x={x + 16} y={126} textAnchor="middle" className="text-[10px] fill-primary-500 dark:fill-primary-400" fontFamily="system-ui">
                    {m.month}
                  </text>
                  <text x={x + 16} y={106 - barH} textAnchor="middle" className="text-[9px] fill-primary-600 dark:fill-primary-300" fontFamily="system-ui">
                    ${m.amount}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Payout Threshold */}
      <div
        className="mb-6 rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
        style={{ animation: `fadeInUp 0.7s ${SPRING} both` }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1">
            <p className="text-sm font-medium text-primary-900 dark:text-primary-100">Payout Progress</p>
            <p className="mt-0.5 text-xs text-primary-500 dark:text-primary-400">
              ${CURRENT_EARNINGS} of ${PAYOUT_THRESHOLD} threshold
            </p>
            <div className="mt-2 h-2 w-full rounded-full bg-primary-100 dark:bg-primary-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-secondary-400 to-tertiary-400 transition-all duration-700"
                style={{ width: `${(CURRENT_EARNINGS / PAYOUT_THRESHOLD) * 100}%` }}
              />
            </div>
          </div>
          <button
            disabled={CURRENT_EARNINGS < PAYOUT_THRESHOLD}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-[0.98]",
              CURRENT_EARNINGS >= PAYOUT_THRESHOLD
                ? "bg-tertiary-500 text-white hover:bg-tertiary-600"
                : "bg-primary-100 dark:bg-primary-800 text-primary-400 dark:text-primary-500 cursor-not-allowed"
            )}
          >
            Request Payout
          </button>
        </div>
      </div>

      {/* Recent Referrals Table */}
      <div
        className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50 overflow-hidden"
        style={{ animation: `fadeInUp 0.75s ${SPRING} both` }}
      >
        <div className="px-5 py-4 border-b border-primary-100 dark:border-primary-800">
          <h2 className="text-sm font-medium text-primary-900 dark:text-primary-100">Recent Referrals</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-primary-100 dark:border-primary-800 text-left">
                <th className="px-5 py-3 text-xs font-medium text-primary-500 dark:text-primary-400">Name</th>
                <th className="px-5 py-3 text-xs font-medium text-primary-500 dark:text-primary-400 hidden sm:table-cell">Email</th>
                <th className="px-5 py-3 text-xs font-medium text-primary-500 dark:text-primary-400">Status</th>
                <th className="px-5 py-3 text-xs font-medium text-primary-500 dark:text-primary-400 hidden md:table-cell">Date</th>
                <th className="px-5 py-3 text-xs font-medium text-primary-500 dark:text-primary-400">Reward</th>
              </tr>
            </thead>
            <tbody>
              {REFERRALS.map((ref, i) => {
                const badge = STATUS_CONFIG[ref.status];
                return (
                  <tr
                    key={ref.email}
                    className="border-b border-primary-50 dark:border-primary-800/50 last:border-0 hover:bg-primary-50/50 dark:hover:bg-primary-800/30 transition-colors"
                    style={{ animation: `fadeInUp 0.4s ${SPRING} ${0.06 * i}s both` }}
                  >
                    <td className="px-5 py-3 font-medium text-primary-900 dark:text-primary-100">{ref.name}</td>
                    <td className="px-5 py-3 text-primary-500 dark:text-primary-400 font-mono text-xs hidden sm:table-cell">{ref.email}</td>
                    <td className="px-5 py-3">
                      <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", badge.bg, badge.text)}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-primary-500 dark:text-primary-400 hidden md:table-cell">{ref.date}</td>
                    <td className="px-5 py-3 font-medium text-primary-900 dark:text-primary-100">{ref.reward}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
