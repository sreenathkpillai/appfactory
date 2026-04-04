"use client";

import { useState, useEffect } from "react";

/**
 * Hero Video Variant
 *
 * Full-width video background hero with gradient overlay, large heading,
 * video placeholder area, and floating feature cards for immersive experience.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - Design system globals.css with semantic tokens
 */

interface HeroVideoProps {
  appName?: string;
  appDescription?: string;
  loginHref?: string;
}

export default function HeroVideoLanding({
  appName = "App Factory",
  appDescription = "A modern platform built with the latest web technologies.",
  loginHref = "/login",
}: HeroVideoProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const features = [
    {
      title: "Lightning Fast",
      desc: "Edge-deployed with sub-100ms response times worldwide.",
      icon: "⚡",
    },
    {
      title: "Secure by Default",
      desc: "Enterprise-grade auth, encryption, and role-based access.",
      icon: "🛡️",
    },
    {
      title: "Developer First",
      desc: "TypeScript, Prisma, and modern tooling out of the box.",
      icon: "🧩",
    },
    {
      title: "Scale Ready",
      desc: "Serverless architecture that grows with your team.",
      icon: "📈",
    },
  ];

  return (
    <div className="relative overflow-hidden" data-testid="landing-hero">
      {/* Hero with Video Background */}
      <section className="relative min-h-screen flex items-center justify-center">
        {/* Video Placeholder Area */}
        <div
          data-testid="landing-video-area"
          className="absolute inset-0 bg-gradient-to-br from-primary-950 via-primary-900 to-secondary-950"
        >
          {/* Animated gradient overlay simulating video */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-secondary-500/5" />

          {/* Decorative grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-32 text-center">
          <h1
            data-testid="landing-heading"
            className={`text-5xl sm:text-6xl lg:text-8xl font-extrabold tracking-tight text-white leading-none transition-all duration-700 ${
              isVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-8"
            }`}
          >
            <span className="text-gradient">{appName}</span>
          </h1>

          <p
            className={`mt-8 text-xl sm:text-2xl text-text-secondary leading-relaxed max-w-2xl mx-auto transition-all duration-700 delay-200 ${
              isVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-8"
            }`}
          >
            {appDescription}
          </p>

          <div
            className={`mt-12 flex items-center justify-center gap-4 transition-all duration-700 delay-300 ${
              isVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-8"
            }`}
          >
            <a
              href={loginHref}
              data-testid="landing-cta-primary"
              className="inline-flex items-center justify-center rounded-lg bg-primary-500 px-8 py-4 text-base font-semibold text-white hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-colors shadow-2xl shadow-primary-500/30"
            >
              Get Started Free
            </a>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/5 px-8 py-4 text-base font-semibold text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20 transition-colors backdrop-blur-sm"
            >
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Floating Feature Cards */}
      <section className="py-24 -mt-32 relative z-20" data-testid="landing-features">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className={`rounded-2xl border border-border bg-surface p-6 shadow-lg transition-all duration-500 hover:-translate-y-1 hover:shadow-xl ${
                  isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-12"
                }`}
                style={{ transitionDelay: `${400 + i * 100}ms` }}
              >
                <div className="text-2xl mb-3">{feature.icon}</div>
                <h3 className="text-lg font-bold text-text-primary">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-text-secondary leading-relaxed">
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
