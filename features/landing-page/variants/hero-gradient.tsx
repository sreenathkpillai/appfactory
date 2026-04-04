"use client";

import * as React from "react";
import {
  PaperPlaneTilt,
  Star,
  Database,
  GitBranch,
  Layout,
  ShieldCheck,
  Lightning,
  Palette,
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
@keyframes drift-a{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(40px,-30px) scale(1.06)}66%{transform:translate(-25px,20px) scale(.95)}}
@keyframes drift-b{0%,100%{transform:translate(0,0) scale(1)}40%{transform:translate(-35px,25px) scale(1.04)}80%{transform:translate(20px,-15px) scale(.97)}}
@keyframes drift-c{0%,100%{transform:translate(0,0)}50%{transform:translate(15px,-20px)}}
@keyframes fade-up{0%{opacity:0;transform:translateY(28px)}100%{opacity:1;transform:translateY(0)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes star-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}`;

const BENTO: { icon: typeof Database; title: string; body: string; span: string }[] = [
  {
    icon: Database,
    title: "Prisma + Neon",
    body: "Type-safe database layer with serverless Postgres. Schema merging handles multi-feature projects.",
    span: "col-span-1",
  },
  {
    icon: GitBranch,
    title: "Feature Branching",
    body: "Each feature is an isolated module. Compose them without merge conflicts or dependency tangles.",
    span: "col-span-1 md:col-span-2",
  },
  {
    icon: Layout,
    title: "Layout Generation",
    body: "Public and portal layouts assembled from config. Route groups, nav items, and middleware wired automatically.",
    span: "col-span-1 md:col-span-2",
  },
  {
    icon: ShieldCheck,
    title: "Auth by Default",
    body: "NextAuth v5 with role-based access. Credentials, OAuth, or magic link strategies swap with a config flag.",
    span: "col-span-1",
  },
  {
    icon: Lightning,
    title: "Edge-Ready",
    body: "Server components and streaming SSR out of the box. No client bundle bloat for data-heavy pages.",
    span: "col-span-1",
  },
  {
    icon: Palette,
    title: "Design Tokens",
    body: "Tailwind CSS 4 with inline theme tokens. Every project supports dark mode and custom brand palettes.",
    span: "col-span-1 md:col-span-2",
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function LandingPageHeroGradient({
  appName = "AppFactory",
}: LandingPageProps) {
  const [email, setEmail] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  const revealRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [revealed, setRevealed] = React.useState<boolean[]>([false, false]);
  React.useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        const idx = revealRefs.current.indexOf(e.target as HTMLDivElement);
        if (idx >= 0 && e.isIntersecting) setRevealed((r) => { const n = [...r]; n[idx] = true; return n; });
      }),
      { threshold: 0.2 },
    );
    revealRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubmitted(true);
    }
  }

  return (
    <div
      data-testid="landing-page"
      className="relative min-h-screen bg-primary-950 text-primary-50 overflow-x-hidden"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Gradient mesh background */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute inset-0 bg-primary-950" />
        <div className="absolute top-[-15%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-accent-600/20 blur-[160px]" style={{ animation: "drift-a 20s ease-in-out infinite" }} />
        <div className="absolute bottom-[10%] right-[15%] w-[40vw] h-[40vw] rounded-full bg-secondary-600/15 blur-[140px]" style={{ animation: "drift-b 24s ease-in-out infinite" }} />
        <div className="absolute top-[40%] left-[60%] w-[25vw] h-[25vw] rounded-full bg-accent-500/10 blur-[100px]" style={{ animation: "drift-c 16s ease-in-out infinite" }} />
      </div>

      {/* ---- Hero ---- */}
      <section className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pt-24 pb-32 text-center">
        {/* Editorial heading */}
        <h1
          className="max-w-4xl text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.05] tracking-tight"
          style={{ animation: `fade-up 0.8s ${SPRING} both`, animationDelay: "0.15s" }}
        >
          <span className="font-serif italic font-normal text-accent-300 dark:text-accent-400">Build</span>
          {" "}what they described.
          <br />
          <span className="font-serif italic font-normal text-secondary-300 dark:text-secondary-400">Ship</span>
          {" "}before the meeting ends.
        </h1>

        <p
          className="mt-6 max-w-xl text-lg text-primary-300 leading-relaxed"
          style={{ animation: `fade-up 0.8s ${SPRING} both`, animationDelay: "0.3s" }}
        >
          {appName} listens to your stakeholder conversations and assembles
          production-ready prototypes with auth, database, and branded UI.
        </p>

        {/* Email capture row */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 flex flex-col sm:flex-row items-center gap-3 w-full max-w-md"
          style={{ animation: `fade-up 0.8s ${SPRING} both`, animationDelay: "0.45s" }}
        >
          {submitted ? (
            <div
              className="flex items-center gap-2 text-accent-400 font-medium"
              style={{ animation: `fade-up 0.4s ${SPRING} both` }}
            >
              <PaperPlaneTilt weight="fill" className="w-5 h-5" />
              <span>You are on the list. We will be in touch.</span>
            </div>
          ) : (
            <>
              <div className="relative flex-1 w-full">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  placeholder="you@company.com"
                  className={[
                    "w-full rounded-xl border px-4 py-3 text-sm outline-none",
                    "bg-primary-900/60 text-primary-50 placeholder:text-primary-500",
                    "border-primary-700",
                    `transition-all duration-300 [transition-timing-function:${SPRING}]`,
                    focused
                      ? "border-accent-500 ring-2 ring-accent-500/30 shadow-lg shadow-accent-500/10"
                      : "hover:border-primary-600",
                  ].join(" ")}
                />
              </div>
              <button
                type="submit"
                className={[
                  "group shrink-0 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-primary-950",
                  "bg-gradient-to-r from-accent-400 to-accent-300",
                  "shadow-lg shadow-accent-500/25",
                  `transition-all duration-300 [transition-timing-function:${SPRING}]`,
                  "hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-950",
                ].join(" ")}
              >
                Get Early Access
                <PaperPlaneTilt weight="bold" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </>
          )}
        </form>

        {/* Social proof */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4" style={{ animation: `fade-up 0.8s ${SPRING} both`, animationDelay: "0.6s" }}>
          <div className="flex -space-x-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-primary-950 bg-gradient-to-br from-accent-400 to-secondary-500" style={{ opacity: 1 - i * 0.08 }} />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} weight="fill" className="w-3.5 h-3.5 text-amber-400" style={{ animation: `star-pulse 2s ease-in-out infinite`, animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
            <span className="text-sm text-primary-300"><strong className="text-primary-100">4.9</strong> from 2,847 reviews</span>
          </div>
        </div>
      </section>

      {/* ---- Bento grid ---- */}
      <section
        ref={(el) => { revealRefs.current[0] = el; }}
        className="relative z-10 max-w-5xl mx-auto px-6 pb-32"
        style={{
          opacity: revealed[0] ? 1 : 0,
          transform: revealed[0] ? "translateY(0)" : "translateY(40px)",
          transition: `all 0.8s ${SPRING}`,
        }}
      >
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-center mb-4">
          Everything you need to ship
        </h2>
        <p className="text-center text-primary-400 mb-14 max-w-lg mx-auto">
          A modular architecture where every piece works alone and composes with everything else.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BENTO.map((item, i) => (
            <div
              key={item.title}
              className={[
                item.span,
                "group rounded-2xl border border-primary-800/60 bg-primary-900/40 backdrop-blur-sm p-6",
                `transition-all duration-300 [transition-timing-function:${SPRING}]`,
                "hover:border-accent-600/40 hover:bg-primary-900/60",
                "hover:shadow-lg hover:shadow-accent-500/5 hover:-translate-y-0.5",
              ].join(" ")}
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div className="w-10 h-10 rounded-xl bg-accent-900/50 text-accent-400 flex items-center justify-center mb-4 transition-colors duration-300 group-hover:bg-accent-800/50">
                <item.icon weight="duotone" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold mb-1.5">{item.title}</h3>
              <p className="text-sm text-primary-400 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---- Final CTA band ---- */}
      <section
        ref={(el) => { revealRefs.current[1] = el; }}
        className="relative z-10"
        style={{
          opacity: revealed[1] ? 1 : 0,
          transform: revealed[1] ? "translateY(0)" : "translateY(32px)",
          transition: `all 0.7s ${SPRING}`,
        }}
      >
        <div className="relative overflow-hidden border-y border-primary-800/60 bg-gradient-to-r from-accent-900/30 via-primary-900/60 to-secondary-900/30">
          {/* Ambient glow */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute top-0 left-1/4 w-96 h-32 bg-accent-500/10 blur-[80px]" />
          </div>

          <div className="relative max-w-4xl mx-auto px-6 py-20 flex flex-col items-center text-center gap-6">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Ready to build something real?
            </h2>
            <p className="text-primary-300 max-w-md">
              Stop wireframing. Start shipping. {appName} takes you from idea
              to deployed prototype faster than you can book a follow-up meeting.
            </p>
            <button
              className={[
                "group inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold text-primary-950",
                "bg-gradient-to-r from-accent-400 to-accent-300",
                "shadow-lg shadow-accent-500/20",
                `transition-all duration-300 [transition-timing-function:${SPRING}]`,
                "hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-950",
              ].join(" ")}
            >
              Start Building Free
              <PaperPlaneTilt weight="bold" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
