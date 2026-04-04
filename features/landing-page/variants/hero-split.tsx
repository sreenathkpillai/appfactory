"use client";

import { useState, useEffect, useRef } from "react";

/**
 * Hero Split Variant
 *
 * Split layout with text and CTAs on the left, abstract visual on the right.
 * Includes testimonial section and logo cloud for social proof.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - Design system globals.css with semantic tokens
 */

interface HeroSplitProps {
  appName?: string;
  appDescription?: string;
  loginHref?: string;
}

export default function HeroSplitLanding({
  appName = "App Factory",
  appDescription = "A modern platform built with the latest web technologies. Streamline your workflow and empower your team.",
  loginHref = "/login",
}: HeroSplitProps) {
  const [isVisible, setIsVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const testimonials = [
    {
      quote: "This platform transformed how our team collaborates. Setup took minutes, not days.",
      author: "Alex Chen",
      role: "Engineering Lead",
    },
    {
      quote: "The best developer experience I've encountered. Clean, fast, and intuitive.",
      author: "Sarah Kim",
      role: "Product Manager",
    },
    {
      quote: "We shipped our MVP in half the time. The built-in patterns saved us weeks.",
      author: "Marcus Rivera",
      role: "CTO, Startup",
    },
  ];

  const logos = [
    "Acme Corp",
    "TechFlow",
    "DataSync",
    "CloudBase",
    "Nextera",
  ];

  return (
    <div className="relative overflow-hidden" data-testid="landing-hero">
      {/* Hero Split Section */}
      <section className="relative min-h-[90vh] flex items-center" ref={heroRef}>
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 w-full">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Text Side */}
            <div
              className={`transition-all duration-700 ${
                isVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              <h1
                data-testid="landing-heading"
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-text-primary leading-tight"
              >
                Build faster with{" "}
                <span className="text-gradient">{appName}</span>
              </h1>

              <p className="mt-6 text-lg text-text-secondary leading-relaxed max-w-lg">
                {appDescription}
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <a
                  href={loginHref}
                  data-testid="landing-cta-primary"
                  className="inline-flex items-center justify-center rounded-lg bg-primary-500 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-colors shadow-lg shadow-primary-500/20"
                >
                  Start Free Trial
                </a>
                <a
                  href="#testimonials"
                  className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-6 py-3 text-sm font-semibold text-text-primary hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-colors"
                >
                  See What Others Say
                </a>
              </div>
            </div>

            {/* Visual Side */}
            <div
              data-testid="landing-visual"
              className={`relative transition-all duration-700 delay-200 ${
                isVisible
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 translate-x-8"
              }`}
            >
              <div className="aspect-square max-w-lg mx-auto rounded-3xl bg-gradient-to-br from-primary-500/20 via-secondary-500/15 to-accent-500/20 border border-border p-8 flex items-center justify-center">
                <div className="w-full h-full rounded-2xl bg-surface border border-border p-6 space-y-4">
                  {/* Abstract dashboard mockup */}
                  <div className="flex gap-2">
                    <div className="h-3 w-3 rounded-full bg-error/40" />
                    <div className="h-3 w-3 rounded-full bg-warning/40" />
                    <div className="h-3 w-3 rounded-full bg-success/40" />
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 w-3/4 rounded bg-primary-500/10" />
                    <div className="h-4 w-1/2 rounded bg-secondary-500/10" />
                    <div className="h-20 w-full rounded-lg bg-primary-500/5 border border-primary-500/10" />
                    <div className="grid grid-cols-3 gap-2">
                      <div className="h-12 rounded bg-primary-500/10" />
                      <div className="h-12 rounded bg-secondary-500/10" />
                      <div className="h-12 rounded bg-accent-500/10" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logo Cloud */}
      <section className="py-16 bg-surface border-y border-border">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-medium text-text-muted mb-8">
            Trusted by teams at
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
            {logos.map((logo) => (
              <span
                key={logo}
                className="text-lg font-bold text-text-tertiary"
              >
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section
        id="testimonials"
        className="py-24"
        data-testid="landing-testimonials"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-text-primary">
              Loved by developers
            </h2>
            <p className="mt-4 text-text-secondary max-w-xl mx-auto">
              See what teams are saying about their experience.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.author}
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <p className="text-sm text-text-secondary leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm font-semibold text-text-primary">
                    {t.author}
                  </p>
                  <p className="text-xs text-text-muted">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
