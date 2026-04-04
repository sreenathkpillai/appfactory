"use client";

import * as React from "react";
import {
  Check,
  X,
  CurrencyDollar,
  Lightning,
  Crown,
  Rocket,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PricingCardsProps {
  appName?: string;
}

interface PlanFeature {
  label: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  icon: React.ReactNode;
  monthlyPrice: number | null;
  annualPrice: number | null;
  description: string;
  features: PlanFeature[];
  cta: string;
  recommended?: boolean;
  customPricing?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes fade-up{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes price-in{0%{opacity:0;transform:scale(.85)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes glow-pulse{0%,100%{opacity:.4}50%{opacity:.7}}`;

/* ------------------------------------------------------------------ */
/*  Plan data                                                          */
/* ------------------------------------------------------------------ */

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    icon: <CurrencyDollar size={24} weight="duotone" />,
    monthlyPrice: 0,
    annualPrice: 0,
    description: "Everything you need to get started. No credit card required.",
    features: [
      { label: "Up to 3 projects", included: true },
      { label: "1 GB storage", included: true },
      { label: "Community support", included: true },
      { label: "Basic analytics", included: true },
      { label: "Custom domains", included: false },
      { label: "Priority support", included: false },
      { label: "Advanced integrations", included: false },
    ],
    cta: "Get Started",
  },
  {
    id: "pro",
    name: "Pro",
    icon: <Lightning size={24} weight="duotone" />,
    monthlyPrice: 29,
    annualPrice: 23,
    description: "For growing teams that need more power and flexibility.",
    features: [
      { label: "Unlimited projects", included: true },
      { label: "50 GB storage", included: true },
      { label: "Priority support", included: true },
      { label: "Advanced analytics", included: true },
      { label: "Custom domains", included: true },
      { label: "Team collaboration", included: true },
      { label: "API access", included: false },
    ],
    cta: "Start Free Trial",
    recommended: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    icon: <Crown size={24} weight="duotone" />,
    monthlyPrice: null,
    annualPrice: null,
    description: "Tailored solutions for large organizations with custom needs.",
    features: [
      { label: "Unlimited everything", included: true },
      { label: "Unlimited storage", included: true },
      { label: "Dedicated support", included: true },
      { label: "Custom analytics", included: true },
      { label: "Custom domains", included: true },
      { label: "SSO & SAML", included: true },
      { label: "Full API access", included: true },
    ],
    cta: "Contact Sales",
    customPricing: true,
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Pricing Cards
 *
 * Three side-by-side plan cards with monthly/annual billing toggle,
 * savings badge, hover-lift effects, and conversion-optimized CTAs.
 * Uses Tailwind semantic tokens -- no hardcoded colors.
 *
 * Required wiring:
 * - design-system feature for color tokens and glass utilities
 */
export default function PricingCards({ appName }: PricingCardsProps) {
  const [annual, setAnnual] = React.useState(false);

  return (
    <div
      data-testid="pricing-page"
      className="relative min-h-screen overflow-hidden bg-surface px-4 py-24 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full bg-primary-500/10 blur-3xl"
          style={{ animation: "glow-pulse 6s ease-in-out infinite" }}
        />
        <div
          className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-secondary-500/10 blur-3xl"
          style={{ animation: "glow-pulse 8s ease-in-out infinite 2s" }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div
          className="mb-16 text-center"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary-500/20 bg-primary-500/10 px-4 py-1.5 text-sm font-medium text-primary-500">
            <Rocket size={16} weight="duotone" />
            Simple, transparent pricing
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
            Choose the plan that
            <span className="text-gradient"> fits your needs</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-text-secondary">
            Start free and scale as you grow. No hidden fees, no surprises.
          </p>
        </div>

        {/* Billing toggle */}
        <div
          data-testid="pricing-toggle"
          className="mb-12 flex items-center justify-center gap-4"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .15s both" }}
        >
          <span
            className={`text-sm font-medium transition-colors ${
              !annual ? "text-text-primary" : "text-text-muted"
            }`}
          >
            Monthly
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={annual}
            onClick={() => setAnnual(!annual)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:ring-offset-2 focus:ring-offset-surface ${
              annual ? "bg-primary-500" : "bg-border"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-surface shadow-lg ring-0 transition-transform ${
                annual ? "translate-x-5" : "translate-x-0.5"
              }`}
              style={{ width: 22, height: 22, marginTop: -0.5 }}
            />
          </button>
          <span
            className={`text-sm font-medium transition-colors ${
              annual ? "text-text-primary" : "text-text-muted"
            }`}
          >
            Annual
          </span>
          {annual && (
            <span
              className="rounded-full bg-tertiary-500/15 px-2.5 py-0.5 text-xs font-semibold text-tertiary-500"
              style={{ animation: "price-in .3s cubic-bezier(.16,1,.3,1) both" }}
            >
              Save 20%
            </span>
          )}
        </div>

        {/* Plan cards */}
        <div className="grid gap-8 md:grid-cols-3">
          {PLANS.map((plan, i) => (
            <div
              key={plan.id}
              data-testid={`pricing-card-${plan.id}`}
              className={`group relative flex flex-col rounded-2xl border p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                plan.recommended
                  ? "border-tertiary-500/40 bg-surface shadow-lg shadow-tertiary-500/5"
                  : "border-border bg-surface hover:border-primary-500/30"
              }`}
              style={{
                animation: `fade-up .6s cubic-bezier(.16,1,.3,1) ${0.2 + i * 0.1}s both`,
              }}
            >
              {/* Recommended ribbon */}
              {plan.recommended && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-tertiary-500 px-4 py-1 text-xs font-bold text-surface shadow-lg shadow-tertiary-500/25"
                    style={{
                      backgroundSize: "200% 100%",
                      animation: "shimmer 3s linear infinite",
                      backgroundImage:
                        "linear-gradient(90deg, transparent 0%, rgba(255,255,255,.15) 50%, transparent 100%)",
                      backgroundColor: "var(--color-tertiary-500)",
                    }}
                  >
                    <Lightning size={12} weight="fill" />
                    Most Popular
                  </span>
                </div>
              )}

              {/* Plan icon + name */}
              <div className="mb-4 flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    plan.recommended
                      ? "bg-tertiary-500/15 text-tertiary-500"
                      : "bg-primary-500/10 text-primary-500"
                  }`}
                >
                  {plan.icon}
                </div>
                <h3 className="text-xl font-bold text-text-primary">
                  {plan.name}
                </h3>
              </div>

              {/* Price */}
              <div className="mb-2 flex items-baseline gap-1">
                {plan.customPricing ? (
                  <span className="text-3xl font-bold text-text-primary">
                    Custom
                  </span>
                ) : (
                  <>
                    <span
                      key={annual ? "annual" : "monthly"}
                      className="text-4xl font-extrabold text-text-primary"
                      style={{
                        animation:
                          "price-in .35s cubic-bezier(.16,1,.3,1) both",
                      }}
                    >
                      ${annual ? plan.annualPrice : plan.monthlyPrice}
                    </span>
                    <span className="text-text-muted">/mo</span>
                  </>
                )}
              </div>

              <p className="mb-6 text-sm text-text-secondary">
                {plan.description}
              </p>

              {/* Feature list */}
              <ul className="mb-8 flex-1 space-y-3">
                {plan.features.map((feat) => (
                  <li key={feat.label} className="flex items-start gap-2.5">
                    {feat.included ? (
                      <Check
                        size={18}
                        weight="bold"
                        className="mt-0.5 shrink-0 text-primary-500"
                      />
                    ) : (
                      <X
                        size={18}
                        weight="bold"
                        className="mt-0.5 shrink-0 text-text-muted/40"
                      />
                    )}
                    <span
                      className={`text-sm ${
                        feat.included
                          ? "text-text-secondary"
                          : "text-text-muted/50"
                      }`}
                    >
                      {feat.label}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <button
                type="button"
                className={`w-full rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 ${
                  plan.recommended
                    ? "bg-tertiary-500 text-surface shadow-lg shadow-tertiary-500/25 hover:shadow-xl hover:shadow-tertiary-500/30 hover:brightness-110"
                    : "border border-border bg-surface text-text-primary hover:border-primary-500/40 hover:bg-surface-hover"
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Trust line */}
        <p
          className="mt-12 text-center text-sm text-text-muted"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .6s both" }}
        >
          All plans include SSL, 99.9% uptime SLA, and GDPR compliance.
        </p>
      </div>
    </div>
  );
}
