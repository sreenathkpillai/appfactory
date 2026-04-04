"use client";

import * as React from "react";
import {
  ArrowRight,
  Users,
  ChartLineUp,
  Lock,
  CloudArrowUp,
  Timer,
  PuzzlePiece,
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
@keyframes fade-up{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fade-left{0%{opacity:0;transform:translateX(32px)}100%{opacity:1;transform:translateX(0)}}
@keyframes float-card{0%,100%{transform:translateY(0) rotate(var(--r))}50%{transform:translateY(-10px) rotate(var(--r))}}
@keyframes drift{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(20px,-15px) scale(1.03)}66%{transform:translate(-15px,10px) scale(.98)}}
@keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
@keyframes pulse-ring{0%{transform:scale(1);opacity:.5}100%{transform:scale(1.6);opacity:0}}`;

/* ------------------------------------------------------------------ */
/*  Logo placeholder names                                             */
/* ------------------------------------------------------------------ */

const LOGOS = ["Vercel", "Stripe", "Linear", "Notion", "Figma", "Supabase"];

/* ------------------------------------------------------------------ */
/*  Feature blocks (alternating layout)                                */
/* ------------------------------------------------------------------ */

const ALTERNATING = [
  {
    icon: CloudArrowUp,
    title: "Deploy to Any Cloud",
    body: "Push to Vercel, Fly, or Railway with a single config flag. Infrastructure choices are deferred, not dictated.",
    visual: "deploy",
  },
  {
    icon: PuzzlePiece,
    title: "Composable Feature Library",
    body: "Every feature is a standalone module with typed variants and visual skins. Mix auth strategies, page layouts, and CRUD patterns without conflicts.",
    visual: "compose",
  },
  {
    icon: Timer,
    title: "15-Second Assembly",
    body: "The compose pipeline copies templates, merges Prisma schemas, wires middleware, and installs dependencies. No code generation magic, just fast file operations.",
    visual: "speed",
  },
];

/* ------------------------------------------------------------------ */
/*  Floating card composition (SVG)                                    */
/* ------------------------------------------------------------------ */

function FloatingCards() {
  const cards = [
    { x: 20, y: 40, w: 160, h: 100, r: -6, delay: "0s", accent: "accent" },
    { x: 80, y: 10, w: 140, h: 90, r: 3, delay: "0.5s", accent: "secondary" },
    { x: 50, y: 110, w: 150, h: 80, r: -2, delay: "1s", accent: "accent" },
  ];

  return (
    <div className="relative w-full h-full min-h-[360px]">
      {cards.map((c, i) => (
        <div
          key={i}
          className={[
            "absolute rounded-2xl border border-primary-200/60 dark:border-primary-700/50",
            "bg-white/70 dark:bg-primary-800/50 backdrop-blur-md shadow-xl",
            `shadow-${c.accent}-500/10`,
          ].join(" ")}
          style={{
            left: `${c.x}px`,
            top: `${c.y}px`,
            width: `${c.w}px`,
            height: `${c.h}px`,
            ["--r" as string]: `${c.r}deg`,
            transform: `rotate(${c.r}deg)`,
            animation: `float-card 5s ease-in-out infinite`,
            animationDelay: c.delay,
          }}
        >
          <div className="p-4 h-full flex flex-col justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full bg-${c.accent}-400 dark:bg-${c.accent}-500`} />
              <div className="h-2 w-16 rounded-full bg-primary-200 dark:bg-primary-700" />
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-primary-100 dark:bg-primary-800" />
              <div className="h-2 w-3/4 rounded-full bg-primary-100 dark:bg-primary-800" />
            </div>
          </div>
        </div>
      ))}
      {/* Ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-accent-400/20 dark:bg-accent-500/15 blur-[80px]"
        style={{ animation: "drift 12s ease-in-out infinite" }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function LandingPageHeroSplit({
  appName = "AppFactory",
}: LandingPageProps) {
  const sectionRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [visible, setVisible] = React.useState<boolean[]>(Array(ALTERNATING.length).fill(false));

  React.useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const idx = sectionRefs.current.indexOf(e.target as HTMLDivElement);
          if (idx >= 0 && e.isIntersecting) {
            setVisible((v) => { const next = [...v]; next[idx] = true; return next; });
          }
        });
      },
      { threshold: 0.25 },
    );
    sectionRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div
      data-testid="landing-page"
      className="relative min-h-screen bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-50 overflow-x-hidden"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* ---- Hero split ---- */}
      <section className="relative z-10 min-h-screen grid lg:grid-cols-[1fr_1fr] items-center max-w-7xl mx-auto px-6 lg:px-12 gap-12 py-24">
        {/* Left: content */}
        <div className="flex flex-col gap-6" style={{ animation: `fade-up 0.7s ${SPRING} both` }}>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
            From conversation
            <br />
            <span className="text-accent-600 dark:text-accent-400">to production.</span>
          </h1>

          <p className="text-lg text-primary-600 dark:text-primary-300 leading-relaxed max-w-lg">
            {appName} turns a stakeholder meeting into a deployed, database-backed
            application. Skip the sprint planning. Ship the prototype today.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-2">
            <button
              className={[
                "group inline-flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white",
                "bg-gradient-to-r from-accent-600 to-accent-500 dark:from-accent-500 dark:to-accent-400",
                "shadow-lg shadow-accent-500/25",
                `transition-all duration-300 [transition-timing-function:${SPRING}]`,
                "hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
              ].join(" ")}
            >
              Get started free
              <ArrowRight weight="bold" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Social proof avatars */}
          <div className="flex items-center gap-3 mt-4">
            <div className="flex -space-x-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full border-2 border-primary-50 dark:border-primary-950 bg-gradient-to-br from-accent-300 to-secondary-400 dark:from-accent-600 dark:to-secondary-600"
                  style={{ animationDelay: `${i * 0.08}s` }}
                />
              ))}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">Join 5,000+ teams</span>
              <span className="text-xs text-primary-500 dark:text-primary-400">already shipping faster</span>
            </div>
          </div>
        </div>

        {/* Right: floating cards */}
        <div
          className="relative hidden lg:block"
          style={{ animation: `fade-left 0.8s ${SPRING} both`, animationDelay: "0.3s" }}
        >
          <FloatingCards />
        </div>
      </section>

      {/* ---- Logo bar ---- */}
      <section className="relative z-10 border-y border-primary-200/50 dark:border-primary-800/50 bg-white/40 dark:bg-primary-900/20 backdrop-blur-sm overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <p className="text-center text-xs uppercase tracking-[0.2em] font-medium text-primary-400 dark:text-primary-500 mb-6">
            Trusted by forward-thinking teams
          </p>
          <div className="flex items-center justify-center gap-12 flex-wrap">
            {LOGOS.map((name) => (
              <span
                key={name}
                className={[
                  "text-lg font-bold tracking-tight text-primary-300 dark:text-primary-700",
                  `transition-colors duration-300 [transition-timing-function:${SPRING}]`,
                  "hover:text-primary-500 dark:hover:text-primary-400",
                ].join(" ")}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Alternating feature sections ---- */}
      <section className="relative z-10 py-32 px-6">
        <div className="max-w-6xl mx-auto space-y-32">
          {ALTERNATING.map((feat, i) => {
            const isReversed = i % 2 !== 0;
            return (
              <div
                key={feat.title}
                ref={(el) => { sectionRefs.current[i] = el; }}
                className={[
                  "grid lg:grid-cols-2 gap-12 lg:gap-20 items-center",
                  isReversed ? "lg:[direction:rtl]" : "",
                ].join(" ")}
                style={{
                  opacity: visible[i] ? 1 : 0,
                  transform: visible[i] ? "translateY(0)" : "translateY(32px)",
                  transition: `all 0.7s ${SPRING}`,
                }}
              >
                {/* Text side */}
                <div className={isReversed ? "lg:[direction:ltr]" : ""}>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent-100 dark:bg-accent-900/40 text-accent-600 dark:text-accent-400 mb-5">
                    <feat.icon weight="duotone" className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">{feat.title}</h3>
                  <p className="text-primary-600 dark:text-primary-400 leading-relaxed max-w-md">{feat.body}</p>
                </div>

                {/* Visual side — abstract SVG block */}
                <div className={[
                  "relative rounded-2xl border border-primary-200/60 dark:border-primary-800/50",
                  "bg-gradient-to-br from-primary-100/50 to-primary-50 dark:from-primary-900/50 dark:to-primary-950",
                  "h-64 lg:h-80 overflow-hidden",
                  isReversed ? "lg:[direction:ltr]" : "",
                ].join(" ")}>
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 300" fill="none" aria-hidden="true">
                    <rect x="30" y="30" width="120" height="80" rx="12" className="fill-accent-200/40 dark:fill-accent-800/30" />
                    <rect x="180" y="60" width="100" height="60" rx="10" className="fill-secondary-200/40 dark:fill-secondary-800/30" />
                    <circle cx="320" cy="100" r="40" className="fill-accent-300/30 dark:fill-accent-700/20" />
                    <rect x="60" y="150" width="160" height="10" rx="5" className="fill-primary-200 dark:fill-primary-800" />
                    <rect x="60" y="175" width="120" height="10" rx="5" className="fill-primary-200/70 dark:fill-primary-800/70" />
                    <circle cx="300" cy="220" r="25" className="fill-accent-200/50 dark:fill-accent-800/40" />
                    <rect x="200" y="200" width="80" height="50" rx="8" className="fill-secondary-100/60 dark:fill-secondary-900/40" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
