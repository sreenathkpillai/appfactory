"use client";

import * as React from "react";
import {
  Lightning,
  ShieldCheck,
  Gauge,
  ArrowUp,
  CaretDown,
  Sparkle,
  Rocket,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface LandingPageProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Design tokens & keyframes                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes bounce-chevron{0%,100%{transform:translateY(0);opacity:.6}50%{transform:translateY(6px);opacity:1}}
@keyframes drift{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(30px,-20px) scale(1.05)}66%{transform:translate(-20px,15px) scale(.97)}}
@keyframes fade-up{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}
@keyframes count-in{0%{opacity:0;transform:scale(.8)}100%{opacity:1;transform:scale(1)}}
@keyframes pill-shine{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Dot grid SVG background                                            */
/* ------------------------------------------------------------------ */

const dotGrid = `url("data:image/svg+xml,%3Csvg width='32' height='32' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='1' fill='%236b728040'/%3E%3C/svg%3E")`;

/* ------------------------------------------------------------------ */
/*  Animated counter hook                                              */
/* ------------------------------------------------------------------ */

function useCounter(target: number, duration: number, trigger: boolean) {
  const [value, setValue] = React.useState(0);
  React.useEffect(() => {
    if (!trigger) return;
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const id = setInterval(() => {
      start += step;
      if (start >= target) {
        setValue(target);
        clearInterval(id);
      } else {
        setValue(start);
      }
    }, 16);
    return () => clearInterval(id);
  }, [target, duration, trigger]);
  return value;
}

/* ------------------------------------------------------------------ */
/*  Stats data                                                         */
/* ------------------------------------------------------------------ */

const STATS = [
  { label: "Teams shipping", value: 10000, suffix: "+", prefix: "" },
  { label: "Uptime", value: 99.9, suffix: "%", prefix: "", decimal: true },
  { label: "Components built", value: 4200, suffix: "+", prefix: "" },
  { label: "Deploy time", value: 15, suffix: "s", prefix: "<" },
] as const;

/* ------------------------------------------------------------------ */
/*  Feature data                                                       */
/* ------------------------------------------------------------------ */

const FEATURES = [
  {
    icon: Lightning,
    title: "Instant Assembly",
    body: "Describe what you need and watch a production-ready app materialize in seconds. No boilerplate, no scaffolding scripts, no wasted sprint cycles.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Auth Built In",
    body: "Every generated project ships with role-based access control, session management, and secure credential handling from the first commit.",
  },
  {
    icon: Gauge,
    title: "Performance by Default",
    body: "Server components, optimized bundles, and edge-ready deployments are not opt-in features. They are the baseline for every project.",
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function LandingPageHeroCentered({
  appName = "AppFactory",
}: LandingPageProps) {
  const [statsVisible, setStatsVisible] = React.useState(false);
  const statsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!statsRef.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setStatsVisible(true); },
      { threshold: 0.3 },
    );
    obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      data-testid="landing-page"
      className="relative min-h-screen bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-50 overflow-x-hidden"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* ---- Background layer ---- */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute inset-0" style={{ backgroundImage: dotGrid, backgroundSize: "32px 32px" }} />
        <div
          className="absolute top-[-10%] left-[15%] w-[40vw] h-[40vw] rounded-full bg-accent-400/15 dark:bg-accent-500/10 blur-[120px]"
          style={{ animation: "drift 18s ease-in-out infinite" }}
        />
        <div
          className="absolute bottom-[-5%] right-[10%] w-[35vw] h-[35vw] rounded-full bg-secondary-400/10 dark:bg-secondary-500/8 blur-[100px]"
          style={{ animation: "drift 22s ease-in-out infinite reverse" }}
        />
      </div>

      {/* ---- Hero ---- */}
      <section className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pt-24 pb-32 text-center">
        {/* Announcement pill */}
        <div
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-accent-300/50 dark:border-accent-600/40 bg-accent-50/80 dark:bg-accent-900/30 px-4 py-1.5 text-xs font-medium text-accent-700 dark:text-accent-300 backdrop-blur-sm"
          style={{ animation: `fade-up 0.6s ${SPRING} both`, animationDelay: "0.1s" }}
        >
          <Sparkle weight="fill" className="w-3.5 h-3.5" />
          <span>New: Bento grid layouts just shipped</span>
        </div>

        {/* Heading */}
        <h1
          className="max-w-3xl text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05]"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.2s" }}
        >
          <span className="bg-gradient-to-br from-primary-900 via-accent-600 to-accent-500 dark:from-primary-50 dark:via-accent-400 dark:to-accent-300 bg-clip-text text-transparent">
            Ship faster.
          </span>
          <br />
          Build smarter.
        </h1>

        {/* Subheading */}
        <p
          className="mt-6 max-w-xl text-lg text-primary-600 dark:text-primary-300 leading-relaxed"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.35s" }}
        >
          {appName} assembles production-ready apps from a conversation.
          Describe your product, get a deployed prototype with auth, database,
          and polished UI in under a minute.
        </p>

        {/* CTAs */}
        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.5s" }}
        >
          <button
            className={[
              "group relative inline-flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white",
              "bg-gradient-to-r from-accent-600 to-accent-500 dark:from-accent-500 dark:to-accent-400",
              "shadow-lg shadow-accent-500/25 dark:shadow-accent-400/20",
              `transition-all duration-300 [transition-timing-function:${SPRING}]`,
              "hover:shadow-xl hover:shadow-accent-500/30 hover:-translate-y-0.5",
              "active:translate-y-0 active:shadow-md",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
            ].join(" ")}
          >
            <Rocket weight="bold" className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            Start Building
          </button>
          <button
            className={[
              "inline-flex items-center gap-2 rounded-xl border border-primary-300 dark:border-primary-700 px-7 py-3 text-sm font-semibold",
              "text-primary-700 dark:text-primary-200 bg-white/60 dark:bg-primary-900/40 backdrop-blur-sm",
              `transition-all duration-300 [transition-timing-function:${SPRING}]`,
              "hover:border-accent-400 dark:hover:border-accent-500 hover:text-accent-600 dark:hover:text-accent-400 hover:-translate-y-0.5",
              "active:translate-y-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400",
            ].join(" ")}
          >
            See how it works
          </button>
        </div>

        {/* Scroll indicator */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-primary-400 dark:text-primary-500"
          style={{ animation: "bounce-chevron 2s ease-in-out infinite" }}
        >
          <span className="text-[10px] uppercase tracking-widest font-medium">Scroll</span>
          <CaretDown weight="bold" className="w-4 h-4" />
        </div>
      </section>

      {/* ---- Feature cards — zig-zag ---- */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-32">
        {FEATURES.map((f, i) => {
          const isOdd = i % 2 !== 0;
          return (
            <div
              key={f.title}
              className={[
                "flex flex-col gap-6 mb-20 last:mb-0",
                isOdd ? "md:flex-row-reverse md:text-right" : "md:flex-row",
                "md:items-center",
              ].join(" ")}
              style={{
                animation: `fade-up 0.7s ${SPRING} both`,
                animationDelay: `${0.15 * i}s`,
              }}
            >
              {/* Icon block */}
              <div
                className={[
                  "shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center",
                  "bg-accent-100 dark:bg-accent-900/40 text-accent-600 dark:text-accent-400",
                  "shadow-sm",
                ].join(" ")}
                style={{ animation: `float 4s ease-in-out infinite`, animationDelay: `${i * 0.5}s` }}
              >
                <f.icon weight="duotone" className="w-7 h-7" />
              </div>

              {/* Text */}
              <div className={isOdd ? "md:mr-6" : "md:ml-6"}>
                <h3 className="text-xl font-bold tracking-tight mb-2">{f.title}</h3>
                <p className="text-primary-600 dark:text-primary-400 leading-relaxed max-w-md">
                  {f.body}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* ---- Stats bar ---- */}
      <section
        ref={statsRef}
        className="relative z-10 border-y border-primary-200/60 dark:border-primary-800/60 bg-white/50 dark:bg-primary-900/30 backdrop-blur-sm"
      >
        <div className="max-w-5xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
          {STATS.map((s, i) => (
            <StatCell key={s.label} stat={s} index={i} visible={statsVisible} />
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCell({ stat, index, visible }: { stat: (typeof STATS)[number]; index: number; visible: boolean }) {
  const target = stat.decimal ? Math.floor(stat.value * 10) : stat.value;
  const raw = useCounter(target, 1400, visible);
  const display = stat.decimal ? (raw / 10).toFixed(1) : raw.toLocaleString();
  return (
    <div
      className="flex flex-col items-center gap-1"
      style={{ animation: visible ? `count-in 0.5s ${SPRING} both` : "none", animationDelay: `${index * 0.1}s` }}
    >
      <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-accent-600 dark:text-accent-400">
        {stat.prefix}{display}{stat.suffix}
      </span>
      <span className="text-xs uppercase tracking-widest font-medium text-primary-500 dark:text-primary-400">
        {stat.label}
      </span>
    </div>
  );
}
