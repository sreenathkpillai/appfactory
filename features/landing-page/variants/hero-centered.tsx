"use client";

import { useState, useEffect, useRef } from "react";

/**
 * Hero Centered Variant
 *
 * Classic centered hero with gradient heading, dual CTA buttons,
 * feature highlight cards, and animated stats counter section.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - Framer Motion (or CSS-only fallback)
 * - Design system globals.css with semantic tokens
 */

interface HeroCenteredProps {
  appName?: string;
  appDescription?: string;
  loginHref?: string;
}

function AnimatedCounter({
  target,
  suffix = "",
}: {
  target: number;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 1500;
          const start = performance.now();

          function tick(now: number) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          }

          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

export function HeroCenteredLanding({
  appName = "App Factory",
  appDescription = "A modern platform built with the latest web technologies.",
  loginHref = "/login",
}: HeroCenteredProps) {
  const features = [
    {
      title: "Fast & Secure",
      desc: "Built on Next.js with enterprise-grade security and edge deployment.",
    },
    {
      title: "Dark Mode",
      desc: "Beautiful light and dark themes that adapt to your system preference.",
    },
    {
      title: "Real-time",
      desc: "See changes instantly across your team with live data sync.",
    },
  ];

  const stats = [
    { label: "Users", target: 500, suffix: "+" },
    { label: "Projects", target: 100, suffix: "+" },
    { label: "Uptime", target: 99, suffix: "%" },
    { label: "Satisfaction", target: 95, suffix: "%" },
  ];

  return (
    <div className="relative overflow-hidden" data-testid="landing-hero">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center">
        <div className="relative z-10 max-w-4xl mx-auto px-6 py-24 text-center">
          <h1
            data-testid="landing-heading"
            className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-text-primary"
          >
            <span className="text-gradient">{appName}</span>
          </h1>

          <p className="mt-6 text-xl text-text-secondary leading-relaxed max-w-2xl mx-auto">
            {appDescription}
          </p>

          <div className="mt-10 flex items-center justify-center gap-4">
            <a
              href={loginHref}
              data-testid="landing-cta-primary"
              className="inline-flex items-center justify-center rounded-lg bg-primary-500 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-colors shadow-lg shadow-primary-500/20"
            >
              Get Started
            </a>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-6 py-3 text-sm font-semibold text-text-primary hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-colors"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-surface" data-testid="landing-stats">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-4xl font-extrabold text-gradient">
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-sm font-medium text-text-secondary">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="py-24"
        data-testid="landing-features"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-text-primary">
              Built for modern teams
            </h2>
            <p className="mt-4 text-text-secondary max-w-xl mx-auto">
              Everything you need to manage your work, all in one place.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-border bg-surface p-6 hover:bg-surface-hover transition-colors"
              >
                <h3 className="text-lg font-bold text-text-primary">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-text-secondary">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/** Page-compatible default export (no custom props) */
export default function LandingPage() {
  return <HeroCenteredLanding />;
}
