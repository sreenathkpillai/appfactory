"use client";

import * as React from "react";
import {
  UserPlus,
  ShoppingCart,
  Warning,
  CreditCard,
  ChatCircle,
  MagnifyingGlass,
  ArrowUp,
  ArrowDown,
  Activity,
  CheckCircle,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DashboardProps {
  appName?: string;
}

type EventType = "signup" | "purchase" | "alert" | "payment" | "comment";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes fadeInRight{0%{opacity:0;transform:translateX(12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes ringFill{0%{--ring-progress:0}100%{--ring-progress:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`;

/* ------------------------------------------------------------------ */
/*  Event styling map                                                  */
/* ------------------------------------------------------------------ */

const EVENT_STYLES: Record<EventType, { icon: typeof UserPlus; bg: string; text: string; dot: string }> = {
  signup:   { icon: UserPlus,     bg: "bg-accent-100 dark:bg-accent-900/40",     text: "text-accent-600 dark:text-accent-400",     dot: "bg-accent-500" },
  purchase: { icon: ShoppingCart,  bg: "bg-secondary-100 dark:bg-secondary-900/40", text: "text-secondary-600 dark:text-secondary-400", dot: "bg-secondary-500" },
  alert:    { icon: Warning,       bg: "bg-warning-100 dark:bg-warning-900/40",   text: "text-warning-600 dark:text-warning-400",   dot: "bg-warning-500" },
  payment:  { icon: CreditCard,    bg: "bg-accent-100 dark:bg-accent-900/40",     text: "text-accent-600 dark:text-accent-400",     dot: "bg-accent-400" },
  comment:  { icon: ChatCircle,    bg: "bg-primary-100 dark:bg-primary-800/60",   text: "text-primary-600 dark:text-primary-400",   dot: "bg-primary-400" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const EVENTS: { type: EventType; title: string; desc: string; time: string; user: string }[] = [
  { type: "signup",   title: "New user registered",     desc: "Amara Chen signed up via Google OAuth",        time: "2 min ago",  user: "AC" },
  { type: "purchase", title: "Order completed",          desc: "David Okafor purchased Pro Plan ($49/mo)",     time: "8 min ago",  user: "DO" },
  { type: "alert",    title: "High error rate detected", desc: "API /v2/users returned 5xx (12 hits)",         time: "14 min ago", user: "SY" },
  { type: "payment",  title: "Invoice paid",             desc: "Priya Sharma paid invoice #INV-4291 ($127)",   time: "23 min ago", user: "PS" },
  { type: "comment",  title: "Feedback submitted",       desc: "Marcus Johnson reviewed landing page",         time: "41 min ago", user: "MJ" },
  { type: "signup",   title: "New user registered",     desc: "Sofia Reyes signed up with email",             time: "1 hr ago",   user: "SR" },
  { type: "purchase", title: "Order completed",          desc: "Kai Nakamura purchased Starter ($19/mo)",      time: "1.5 hr ago", user: "KN" },
  { type: "alert",    title: "Spike in traffic",         desc: "Referral traffic from Hacker News (+340%)",    time: "2.5 hr ago", user: "SY" },
];

const FILTERS: { label: string; value: EventType | "all" }[] = [
  { label: "All", value: "all" }, { label: "Sign-ups", value: "signup" },
  { label: "Purchases", value: "purchase" }, { label: "Alerts", value: "alert" },
  { label: "Payments", value: "payment" }, { label: "Comments", value: "comment" },
];

const RINGS = [
  { label: "MRR Target", value: 73, color: "var(--color-accent-500)", track: "var(--color-primary-800)" },
  { label: "User Goal", value: 89, color: "var(--color-secondary-500)", track: "var(--color-primary-800)" },
  { label: "Uptime", value: 99.7, color: "var(--color-accent-400)", track: "var(--color-primary-800)" },
];

const SUMMARY = [
  { label: "Events today", value: "1,847", trend: 12.3, up: true },
  { label: "Active users", value: "342", trend: 4.7, up: true },
  { label: "Errors", value: "23", trend: -18.2, up: false },
  { label: "Avg. response", value: "142ms", trend: -6.1, up: true },
];

/* ------------------------------------------------------------------ */
/*  Progress Ring                                                      */
/* ------------------------------------------------------------------ */

function ProgressRing({ value, color, track, size = 72 }: {
  value: number; color: string; track: string; size?: number;
}) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / 100, 1);
  const [anim, setAnim] = React.useState(0);

  React.useEffect(() => {
    const dur = 1200; const t0 = performance.now();
    function tick(now: number) {
      const p = Math.min((now - t0) / dur, 1);
      setAnim((1 - Math.pow(1 - p, 3)) * pct);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [pct]);

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth="6" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6"
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - anim)}
        style={{ transition: "stroke-dashoffset 0.1s linear" }} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DashboardActivityFeed({ appName = "Activity" }: DashboardProps) {
  const [filter, setFilter] = React.useState<EventType | "all">("all");
  const [search, setSearch] = React.useState("");

  const filtered = EVENTS.filter((e) => {
    if (filter !== "all" && e.type !== filter) return false;
    if (search && !e.title.toLowerCase().includes(search.toLowerCase()) && !e.desc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div
      data-testid="dashboard"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-7xl mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50 font-[Geist,Outfit,system-ui]">
          {appName}
        </h1>
        <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
          Real-time events and performance overview.
        </p>
      </div>

      {/* Split Layout */}
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Activity Feed — 3 cols */}
        <div
          className="lg:col-span-3"
          style={{ animation: `fadeInLeft 0.5s ${SPRING} 100ms both` }}
        >
          <div className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6">
            {/* Feed Header */}
            <div className="flex items-center gap-2 mb-5">
              <Activity weight="duotone" className="w-4.5 h-4.5 text-accent-500 dark:text-accent-400" />
              <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100">Live Feed</h2>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-100 dark:bg-accent-900/40 text-[10px] font-medium text-accent-600 dark:text-accent-400">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 dark:bg-accent-400" style={{ animation: "pulse 2s ease infinite" }} />
                Live
              </span>
            </div>

            {/* Search + Filters */}
            <div className="relative mb-3">
              <MagnifyingGlass weight="regular" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400 dark:text-primary-500" />
              <input type="text" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)}
                className={`w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-800/60 text-sm text-primary-800 dark:text-primary-200 placeholder:text-primary-400 dark:placeholder:text-primary-500 pl-9 pr-4 py-2 outline-none focus:ring-2 focus:ring-accent-200 dark:focus:ring-accent-800 transition-all duration-200 [transition-timing-function:${SPRING}]`} />
            </div>
            <div className="flex flex-wrap gap-1.5 mb-5">
              {FILTERS.map((f) => (
                <button key={f.value} onClick={() => setFilter(f.value)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors duration-200 [transition-timing-function:${SPRING}] ${filter === f.value ? "bg-accent-500/10 text-accent-600 dark:text-accent-400" : "text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800/40"}`}>
                  {f.label}
                </button>
              ))}
            </div>

            {/* Event List */}
            <div className="space-y-1">
              {filtered.map((ev, i) => {
                const s = EVENT_STYLES[ev.type]; const Icon = s.icon;
                return (
                  <div key={`${ev.type}-${i}`} className={`flex items-start gap-3 p-3 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-800/30 transition-colors duration-150 [transition-timing-function:${SPRING}]`}
                    style={{ animation: `fadeInUp 0.4s ${SPRING} ${150 + i * 60}ms both` }}>
                    <div className={`flex-shrink-0 w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center`}>
                      <Icon weight="duotone" className={`w-4 h-4 ${s.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-primary-800 dark:text-primary-100 truncate">{ev.title}</p>
                        <span className={`flex-shrink-0 w-1.5 h-1.5 rounded-full ${s.dot}`} />
                      </div>
                      <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5 truncate">{ev.desc}</p>
                    </div>
                    <div className="flex-shrink-0 flex flex-col items-end gap-1">
                      <span className="text-[10px] text-primary-400 dark:text-primary-500 whitespace-nowrap">{ev.time}</span>
                      <span className="w-6 h-6 rounded-full bg-primary-200 dark:bg-primary-700 flex items-center justify-center text-[9px] font-bold text-primary-600 dark:text-primary-300">{ev.user}</span>
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="py-12 text-center">
                  <CheckCircle weight="thin" className="w-10 h-10 text-primary-300 dark:text-primary-600 mx-auto mb-2" />
                  <p className="text-sm text-primary-400 dark:text-primary-500">No matching events</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Summary Stats — 2 cols */}
        <div
          className="lg:col-span-2 space-y-4"
          style={{ animation: `fadeInRight 0.5s ${SPRING} 200ms both` }}
        >
          {/* Progress Rings */}
          <div className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6">
            <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-5">Key Metrics</h2>
            <div className="flex justify-around">
              {RINGS.map((ring, i) => (
                <div
                  key={ring.label}
                  className="flex flex-col items-center gap-2"
                  style={{ animation: `fadeInUp 0.5s ${SPRING} ${400 + i * 100}ms both` }}
                >
                  <div className="relative">
                    <ProgressRing value={ring.value} color={ring.color} track={ring.track} />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-primary-800 dark:text-primary-100 tabular-nums">
                      {ring.value}%
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-primary-500 dark:text-primary-400 text-center">
                    {ring.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6">
            <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-4">Today&apos;s Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              {SUMMARY.map((st, i) => {
                const positive = st.label === "Errors" ? !st.up : st.up;
                return (
                  <div key={st.label} className={`rounded-lg bg-primary-50 dark:bg-primary-800/40 p-3 hover:-translate-y-0.5 transition-transform duration-200 [transition-timing-function:${SPRING}]`}
                    style={{ animation: `fadeInUp 0.4s ${SPRING} ${600 + i * 80}ms both` }}>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400">{st.label}</span>
                    <p className="text-lg font-bold text-primary-900 dark:text-primary-50 tabular-nums mt-1">{st.value}</p>
                    <div className="flex items-center gap-0.5 mt-1">
                      {st.up ? <ArrowUp weight="bold" className="w-3 h-3 text-accent-500 dark:text-accent-400" /> : <ArrowDown weight="bold" className="w-3 h-3 text-error-500 dark:text-error-400" />}
                      <span className={`text-[10px] font-medium ${positive ? "text-accent-600 dark:text-accent-400" : "text-error-600 dark:text-error-400"}`}>{Math.abs(st.trend)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Event Breakdown */}
          <div className="rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6">
            <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100 mb-4">Event Breakdown</h2>
            <div className="space-y-3">
              {(["signup", "purchase", "alert", "payment"] as EventType[]).map((type, i) => {
                const s = EVENT_STYLES[type]; const Icon = s.icon;
                const pct = Math.round((EVENTS.filter((e) => e.type === type).length / EVENTS.length) * 100);
                return (
                  <div key={type} className="flex items-center gap-3" style={{ animation: `fadeInUp 0.4s ${SPRING} ${800 + i * 60}ms both` }}>
                    <div className={`w-6 h-6 rounded flex items-center justify-center ${s.bg}`}>
                      <Icon weight="duotone" className={`w-3.5 h-3.5 ${s.text}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-primary-600 dark:text-primary-300 capitalize">{type}s</span>
                        <span className="text-[10px] tabular-nums text-primary-400">{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-primary-100 dark:bg-primary-800 overflow-hidden">
                        <div className={`h-full rounded-full ${s.dot} origin-left`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
