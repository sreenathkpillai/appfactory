"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Animated counter — rAF-driven, Intersection Observer triggered, no deps
// ---------------------------------------------------------------------------

function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
  duration = 1800,
}: {
  target: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}) {
  const [count, setCount] = useState(0);
  const spanRef = useRef<HTMLSpanElement>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setCount(target);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasRun.current) {
          hasRun.current = true;
          const start = performance.now();

          function tick(now: number) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Cubic ease-out
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          }

          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={spanRef}>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Scroll-reveal hook — adds a CSS class when element enters the viewport
// ---------------------------------------------------------------------------

function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

// ---------------------------------------------------------------------------
// SVG icon set — inline, no external icon library dependency
// ---------------------------------------------------------------------------

function IconZap({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function IconLayers({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function IconShield({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function IconCode({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

function IconArrowRight({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Feature card data
// ---------------------------------------------------------------------------

const FEATURES = [
  {
    icon: IconZap,
    title: "Deploy in seconds",
    description:
      "From YAML config to a running Next.js app — complete with auth, database schema, API routes, and a polished UI. No boilerplate, no guesswork.",
    accent: "primary",
  },
  {
    icon: IconLayers,
    title: "Composable by design",
    description:
      "Every generated module is independent. Swap the auth layer, extend a model, or drop in a new feature without touching the rest of the system.",
    accent: "secondary",
  },
  {
    icon: IconShield,
    title: "Production ready",
    description:
      "Role-based access control, Zod-validated APIs, Prisma with Neon serverless Postgres, and Core Web Vitals optimized output — out of the box.",
    accent: "accent",
  },
  {
    icon: IconCode,
    title: "Your code, your rules",
    description:
      "The output is clean, readable TypeScript — no magic strings or hidden abstractions. Read it, modify it, and own it from day one.",
    accent: "primary",
  },
] as const;

// ---------------------------------------------------------------------------
// Stat data
// ---------------------------------------------------------------------------

const STATS = [
  { label: "Apps generated", target: 2400, suffix: "+" },
  { label: "Hours saved", target: 18000, suffix: "+" },
  { label: "Uptime SLA", target: 99.9, suffix: "%", isDecimal: true },
  { label: "Developer satisfaction", target: 97, suffix: "%" },
] as const;

// ---------------------------------------------------------------------------
// Feature card component
// ---------------------------------------------------------------------------

function FeatureCard({
  icon: Icon,
  title,
  description,
  accent,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  accent: "primary" | "secondary" | "accent";
  delay: number;
}) {
  const { ref, visible } = useReveal(0.1);

  const iconBg = {
    primary: "bg-primary-500/10 text-primary-500",
    secondary: "bg-secondary-500/10 text-secondary-500",
    accent: "bg-accent-500/10 text-accent-500",
  }[accent];

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "group relative rounded-2xl border border-border bg-surface p-6",
        "transition-all duration-500 ease-out",
        "hover:border-border-strong hover:shadow-lg",
        "hover:-translate-y-0.5",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      )}
    >
      {/* Subtle hover glow — uses a pseudo-element via inline style trick */}
      <div
        className={cn(
          "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100",
          "transition-opacity duration-500 pointer-events-none",
          "bg-gradient-to-br from-primary-500/5 to-transparent"
        )}
        aria-hidden="true"
      />

      <div
        className={cn(
          "relative mb-4 inline-flex items-center justify-center",
          "h-10 w-10 rounded-xl",
          iconBg
        )}
      >
        <Icon className="h-5 w-5" />
      </div>

      <h3 className="relative text-base font-semibold text-text-primary mb-2 tracking-tight">
        {title}
      </h3>
      <p className="relative text-sm text-text-secondary leading-relaxed">
        {description}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Background decoration — CSS-only gradient orbs + dot grid
// ---------------------------------------------------------------------------

function BackgroundDecor() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Gradient orb — top left */}
      <div
        className="absolute -top-[20%] -left-[10%] h-[60vw] w-[60vw] max-h-[800px] max-w-[800px] rounded-full"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in srgb, var(--primary-500) 18%, transparent), transparent 70%)",
          filter: "blur(60px)",
        }}
      />
      {/* Gradient orb — bottom right */}
      <div
        className="absolute -bottom-[20%] -right-[10%] h-[50vw] w-[50vw] max-h-[600px] max-w-[600px] rounded-full"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in srgb, var(--accent-500) 12%, transparent), transparent 70%)",
          filter: "blur(80px)",
        }}
      />
      {/* Dot grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--text-primary) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pill badge
// ---------------------------------------------------------------------------

function AnnouncementPill() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-primary-500/30 bg-primary-500/8 px-4 py-1.5 text-xs font-medium text-primary-500 mb-8 select-none">
      <span
        className="relative flex h-2 w-2"
        aria-hidden="true"
      >
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-500 opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-500" />
      </span>
      Now in production — v2.0 released
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hero section
// ---------------------------------------------------------------------------

function HeroSection() {
  const { ref, visible } = useReveal(0);

  return (
    <section
      className="relative flex min-h-[90vh] items-center justify-center pt-24 pb-16"
      aria-labelledby="hero-heading"
    >
      <BackgroundDecor />

      <div
        ref={ref}
        className={cn(
          "relative z-10 mx-auto max-w-4xl px-6 text-center",
          "transition-all duration-700 ease-out",
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}
        data-testid="landing-hero"
      >
        <AnnouncementPill />

        {/* Main headline */}
        <h1
          id="hero-heading"
          data-testid="landing-heading"
          className={cn(
            "text-[clamp(3rem,7vw+0.5rem,6rem)] font-extrabold leading-[1.02] tracking-[-0.035em]",
            "text-text-primary"
          )}
        >
          Ship faster.{" "}
          <span
            className="text-gradient"
            style={{
              // Explicit fallback for environments where .text-gradient isn't loaded yet
              display: "inline-block",
            }}
          >
            Build smarter.
          </span>
        </h1>

        {/* Sub-headline */}
        <p
          className={cn(
            "mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed",
            "text-text-secondary"
          )}
          style={{ transitionDelay: "100ms" }}
        >
          Stop scaffolding. Start shipping. App Factory turns a single YAML
          config into a complete, production-grade Next.js application — auth,
          database, API, and UI included.
        </p>

        {/* CTA row */}
        <div
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3"
          style={{ transitionDelay: "180ms" }}
        >
          <a
            href="/login"
            data-testid="landing-cta-primary"
            className={cn(
              "inline-flex items-center justify-center gap-2",
              "rounded-xl bg-primary-500 px-7 py-3.5",
              "text-sm font-semibold text-white",
              "shadow-lg shadow-primary-500/25",
              "hover:bg-primary-600 hover:shadow-primary-500/35 hover:-translate-y-px",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              "active:translate-y-0 active:shadow-none",
              "transition-all duration-150 ease-out"
            )}
          >
            Start building free
            <IconArrowRight className="h-4 w-4" />
          </a>

          <a
            href="#features"
            className={cn(
              "inline-flex items-center justify-center gap-2",
              "rounded-xl border border-border bg-surface px-7 py-3.5",
              "text-sm font-semibold text-text-primary",
              "hover:bg-surface-elevated hover:border-border-strong hover:-translate-y-px",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              "active:translate-y-0",
              "transition-all duration-150 ease-out"
            )}
          >
            See how it works
          </a>
        </div>

        {/* Trust nudge */}
        <p className="mt-6 text-xs text-text-tertiary">
          No credit card required &middot; Setup in under 60 seconds
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Stats section
// ---------------------------------------------------------------------------

function StatsSection() {
  const { ref, visible } = useReveal(0.2);

  return (
    <section
      aria-label="Platform statistics"
      data-testid="landing-stats"
      className="relative py-16 border-y border-border"
    >
      {/* Subtle background fill */}
      <div className="absolute inset-0 bg-surface opacity-60 pointer-events-none" aria-hidden="true" />

      <div
        ref={ref}
        className={cn(
          "relative z-10 mx-auto max-w-5xl px-6",
          "transition-all duration-700 ease-out",
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
        )}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x-0 md:divide-x divide-border">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={cn(
                "flex flex-col items-center py-8 px-6 text-center",
                // Add top border on mobile for rows 2+
                i >= 2 && "border-t border-border md:border-t-0"
              )}
            >
              <p className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gradient leading-none tabular-nums">
                {"isDecimal" in stat && stat.isDecimal ? (
                  // Decimal stats show final value directly once in view — no rAF flicker
                  <DecimalStat target={stat.target} suffix={stat.suffix} />
                ) : (
                  <AnimatedCounter
                    target={stat.target}
                    suffix={stat.suffix}
                    duration={1600}
                  />
                )}
              </p>
              <p className="mt-2 text-sm font-medium text-text-secondary">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Simple reveal-on-scroll for decimal values (99.9%) — no rAF counting needed
function DecimalStat({ target, suffix }: { target: number; suffix?: string }) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={spanRef}>
      {show ? target : 0}
      {suffix}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Features section
// ---------------------------------------------------------------------------

function FeaturesSection() {
  const { ref, visible } = useReveal(0.1);

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      data-testid="landing-features"
      className="relative py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Section header */}
        <div
          ref={ref}
          className={cn(
            "mx-auto mb-16 max-w-2xl text-center",
            "transition-all duration-700 ease-out",
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          )}
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-primary-500 mb-3">
            Why App Factory
          </p>
          <h2
            id="features-heading"
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary"
          >
            Everything production apps need.
            <br />
            <span className="text-gradient">Nothing they don&apos;t.</span>
          </h2>
          <p className="mt-4 text-base text-text-secondary leading-relaxed">
            Built for engineers who respect their time. Every decision in the
            generated output has been made intentionally — you pick up from
            a strong foundation, not a starting gun.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, i) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              accent={feature.accent}
              delay={i * 80}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Final CTA band
// ---------------------------------------------------------------------------

function CtaBand() {
  const { ref, visible } = useReveal(0.2);

  return (
    <section
      aria-label="Call to action"
      className="relative py-24 overflow-hidden"
    >
      {/* Gradient fill */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, color-mix(in srgb, var(--primary-500) 10%, transparent), transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-surface opacity-40 pointer-events-none" aria-hidden="true" />

      <div
        ref={ref}
        className={cn(
          "relative z-10 mx-auto max-w-2xl px-6 text-center",
          "transition-all duration-700 ease-out",
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
        )}
      >
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary mb-4">
          Your next app is{" "}
          <span className="text-gradient">one config away.</span>
        </h2>
        <p className="text-base text-text-secondary mb-8 leading-relaxed">
          Join thousands of engineers who stopped writing boilerplate and
          started shipping products.
        </p>
        <a
          href="/login"
          className={cn(
            "inline-flex items-center justify-center gap-2",
            "rounded-xl bg-primary-500 px-8 py-4",
            "text-sm font-semibold text-white",
            "shadow-lg shadow-primary-500/30",
            "hover:bg-primary-600 hover:shadow-primary-500/40 hover:-translate-y-px",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            "active:translate-y-0",
            "transition-all duration-150 ease-out"
          )}
        >
          Get started free
          <IconArrowRight className="h-4 w-4" />
        </a>
        <p className="mt-4 text-xs text-text-tertiary">
          Open beta &middot; Free while we build &middot; No card required
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Root layout wrapper
// ---------------------------------------------------------------------------

function HeroCenteredLanding() {
  return (
    <div className="relative min-h-screen bg-background text-foreground antialiased overflow-x-hidden">
      <HeroSection />
      <StatsSection />
      <FeaturesSection />
      <CtaBand />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page-compatible default export — no custom props, satisfies Next.js
// ---------------------------------------------------------------------------
export default function LandingPage() {
  return <HeroCenteredLanding />;
}
