"use client";

import * as React from "react";
import {
  Check,
  X,
  Crown,
  Lightning,
  Sparkle,
  Buildings,
  CaretDown,
  Warning,
  Star,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PlanFeature {
  name: string;
  free: boolean | string;
  starter: boolean | string;
  pro: boolean | string;
  enterprise: boolean | string;
}

interface Plan {
  id: string;
  name: string;
  icon: React.ReactNode;
  monthlyPrice: number | null;
  annualPrice: number | null;
  description: string;
  features: string[];
  missing: string[];
  cta: string;
  popular?: boolean;
  contactSales?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes plans-fade-up{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}
@keyframes plans-glow{0%,100%{opacity:.3}50%{opacity:.55}}
@keyframes plans-shimmer{0%{background-position:-200% center}100%{background-position:200% center}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const CURRENT_PLAN_ID = "starter";

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    icon: <Sparkle size={22} weight="duotone" />,
    monthlyPrice: 0,
    annualPrice: 0,
    description: "For individuals exploring the platform.",
    features: ["1 project", "500 API calls/mo", "1 GB storage", "Community support"],
    missing: ["Team members", "Custom domain", "Priority support", "SSO"],
    cta: "Get Started",
  },
  {
    id: "starter",
    name: "Starter",
    icon: <Lightning size={22} weight="duotone" />,
    monthlyPrice: 12,
    annualPrice: 10,
    description: "For small teams getting off the ground.",
    features: [
      "5 projects",
      "5,000 API calls/mo",
      "10 GB storage",
      "5 team members",
      "Email support",
    ],
    missing: ["Custom domain", "Priority support", "SSO"],
    cta: "Current Plan",
  },
  {
    id: "pro",
    name: "Pro",
    icon: <Crown size={22} weight="duotone" />,
    monthlyPrice: 39,
    annualPrice: 32,
    description: "For growing teams that need more power.",
    features: [
      "Unlimited projects",
      "50,000 API calls/mo",
      "50 GB storage",
      "25 team members",
      "Custom domain",
      "Priority support",
    ],
    missing: ["SSO"],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    icon: <Buildings size={22} weight="duotone" />,
    monthlyPrice: null,
    annualPrice: null,
    description: "For organizations with advanced needs.",
    features: [
      "Unlimited everything",
      "Unlimited API calls",
      "500 GB storage",
      "Unlimited team members",
      "Custom domain",
      "Priority support",
      "SSO & SAML",
      "Dedicated account manager",
    ],
    missing: [],
    cta: "Contact Sales",
    contactSales: true,
  },
];

const COMPARISON_FEATURES: PlanFeature[] = [
  { name: "Projects", free: "1", starter: "5", pro: "Unlimited", enterprise: "Unlimited" },
  { name: "API Calls", free: "500/mo", starter: "5,000/mo", pro: "50,000/mo", enterprise: "Unlimited" },
  { name: "Storage", free: "1 GB", starter: "10 GB", pro: "50 GB", enterprise: "500 GB" },
  { name: "Team Members", free: false, starter: "5", pro: "25", enterprise: "Unlimited" },
  { name: "Custom Domain", free: false, starter: false, pro: true, enterprise: true },
  { name: "Priority Support", free: false, starter: false, pro: true, enterprise: true },
  { name: "SSO / SAML", free: false, starter: false, pro: false, enterprise: true },
  { name: "SLA Guarantee", free: false, starter: false, pro: false, enterprise: true },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Subscriptions Plans
 *
 * Plan comparison with monthly/annual toggle, tiered cards,
 * feature matrix, and downgrade warnings.
 */
export default function SubscriptionsPlans() {
  const [annual, setAnnual] = React.useState(false);
  const [showTable, setShowTable] = React.useState(false);
  const [downgradeTarget, setDowngradeTarget] = React.useState<string | null>(null);

  function handleSelectPlan(planId: string) {
    const currentIdx = PLANS.findIndex((p) => p.id === CURRENT_PLAN_ID);
    const targetIdx = PLANS.findIndex((p) => p.id === planId);
    if (targetIdx < currentIdx) {
      setDowngradeTarget(planId);
    } else {
      setDowngradeTarget(null);
    }
  }

  return (
    <div
      data-testid="subscriptions-plans-page"
      className="relative min-h-screen overflow-hidden bg-surface px-4 py-12 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Ambient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 left-1/4 h-[560px] w-[560px] rounded-full bg-primary-500/8 blur-3xl dark:bg-primary-500/5"
          style={{ animation: "plans-glow 7s ease-in-out infinite" }}
        />
        <div
          className="absolute -bottom-40 right-1/4 h-[480px] w-[480px] rounded-full bg-tertiary-500/8 blur-3xl dark:bg-tertiary-500/5"
          style={{ animation: "plans-glow 9s ease-in-out infinite 2s" }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div
          className="mb-10 text-center"
          style={{ animation: "plans-fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Choose Your Plan
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-text-secondary">
            Scale as you grow. All plans include core features with no hidden fees.
          </p>
        </div>

        {/* Billing toggle */}
        <div
          data-testid="subscriptions-billing-toggle"
          className="mb-10 flex items-center justify-center gap-3"
          style={{ animation: "plans-fade-up .6s cubic-bezier(.16,1,.3,1) .08s both" }}
        >
          <span className={cn("text-sm font-medium transition-colors", !annual ? "text-text-primary" : "text-text-muted")}>
            Monthly
          </span>
          <button
            type="button"
            onClick={() => setAnnual((v) => !v)}
            className={cn(
              "relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50",
              annual ? "bg-primary-500" : "bg-border"
            )}
            aria-label="Toggle annual billing"
          >
            <span
              className={cn(
                "inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300",
                annual ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
          <span className={cn("text-sm font-medium transition-colors", annual ? "text-text-primary" : "text-text-muted")}>
            Annual
          </span>
          {annual && (
            <span className="rounded-full bg-primary-500/12 px-2.5 py-0.5 text-xs font-semibold text-primary-600 dark:text-primary-400">
              Save 20%
            </span>
          )}
        </div>

        {/* Plan cards */}
        <div className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan, idx) => {
            const isCurrent = plan.id === CURRENT_PLAN_ID;
            const price = annual ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.id}
                data-testid="subscriptions-plan-card"
                className={cn(
                  "relative flex flex-col rounded-2xl border bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98]",
                  plan.popular
                    ? "border-primary-500/40 shadow-lg shadow-primary-500/10"
                    : "border-border shadow-md shadow-primary-500/3",
                  isCurrent && "ring-2 ring-primary-500/30"
                )}
                style={{
                  animation: `plans-fade-up .6s cubic-bezier(.16,1,.3,1) ${0.12 + idx * 0.08}s both`,
                }}
              >
                {/* Popular badge */}
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-500 px-3 py-1 text-xs font-semibold text-white shadow-lg shadow-primary-500/30">
                      <Star size={12} weight="fill" />
                      Recommended
                    </span>
                  </div>
                )}

                {/* Current badge */}
                {isCurrent && (
                  <div
                    data-testid="subscriptions-current-badge"
                    className="absolute -top-3 left-1/2 -translate-x-1/2"
                  >
                    <span className="rounded-full bg-secondary-500/15 px-3 py-1 text-xs font-semibold text-secondary-600 dark:text-secondary-400">
                      Current
                    </span>
                  </div>
                )}

                <div className={cn("mb-4 flex h-10 w-10 items-center justify-center rounded-xl", plan.popular ? "bg-primary-500/15 text-primary-500" : "bg-surface-hover text-text-secondary")}>
                  {plan.icon}
                </div>

                <h3 className="text-lg font-bold text-text-primary">{plan.name}</h3>
                <p className="mb-4 mt-1 text-sm text-text-secondary">{plan.description}</p>

                {/* Price */}
                <div className="mb-6">
                  {plan.contactSales ? (
                    <p className="text-2xl font-bold text-text-primary">Custom</p>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-text-primary font-mono tabular-nums">
                        ${price}
                      </span>
                      <span className="text-sm text-text-muted">/mo</span>
                    </div>
                  )}
                  {annual && !plan.contactSales && plan.monthlyPrice !== null && plan.monthlyPrice > 0 && (
                    <p className="mt-1 text-xs text-text-muted line-through font-mono tabular-nums">
                      ${plan.monthlyPrice}/mo
                    </p>
                  )}
                </div>

                {/* Features */}
                <ul className="mb-6 flex-1 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm text-text-primary">
                      <Check size={16} weight="bold" className="mt-0.5 flex-shrink-0 text-primary-500" />
                      {feat}
                    </li>
                  ))}
                  {plan.missing.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm text-text-muted">
                      <X size={16} weight="bold" className="mt-0.5 flex-shrink-0 text-text-muted/50" />
                      {feat}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  data-testid={plan.contactSales ? "subscriptions-contact-sales" : undefined}
                  type="button"
                  disabled={isCurrent}
                  onClick={() => handleSelectPlan(plan.id)}
                  className={cn(
                    "w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-500/50",
                    isCurrent
                      ? "cursor-default border border-border bg-surface-hover text-text-muted"
                      : plan.popular
                        ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110"
                        : "border border-border bg-surface text-text-primary hover:border-primary-500/30 hover:bg-surface-hover"
                  )}
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>

        {/* Downgrade warning */}
        {downgradeTarget && (
          <div
            data-testid="subscriptions-downgrade-warning"
            className="mb-8 rounded-2xl border border-tertiary-500/30 bg-tertiary-500/5 p-5"
            style={{ animation: "plans-fade-up .4s cubic-bezier(.16,1,.3,1) both" }}
          >
            <div className="flex items-start gap-3">
              <Warning size={20} weight="duotone" className="mt-0.5 flex-shrink-0 text-tertiary-600 dark:text-tertiary-400" />
              <div>
                <p className="text-sm font-semibold text-tertiary-700 dark:text-tertiary-300">
                  Downgrade Warning
                </p>
                <p className="mt-1 text-sm text-tertiary-600 dark:text-tertiary-400">
                  Switching to{" "}
                  <span className="font-semibold">
                    {PLANS.find((p) => p.id === downgradeTarget)?.name}
                  </span>{" "}
                  may reduce your available features and usage limits. Changes take effect at the end of your current billing cycle.
                </p>
                <div className="mt-3 flex gap-3">
                  <button
                    type="button"
                    className="rounded-lg bg-tertiary-500 px-4 py-1.5 text-xs font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98]"
                  >
                    Confirm Downgrade
                  </button>
                  <button
                    type="button"
                    onClick={() => setDowngradeTarget(null)}
                    className="rounded-lg border border-tertiary-500/30 px-4 py-1.5 text-xs font-semibold text-tertiary-600 transition-colors hover:bg-tertiary-500/10 dark:text-tertiary-400"
                  >
                    Keep Current Plan
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Feature comparison toggle */}
        <div
          className="mx-auto max-w-4xl"
          style={{ animation: "plans-fade-up .6s cubic-bezier(.16,1,.3,1) .48s both" }}
        >
          <button
            data-testid="subscriptions-feature-table"
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="mx-auto flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text-primary transition-all duration-200 hover:border-primary-500/30 hover:bg-surface-hover active:scale-[0.98]"
          >
            Full Feature Comparison
            <CaretDown
              size={16}
              weight="bold"
              className={cn("transition-transform duration-300", showTable && "rotate-180")}
            />
          </button>

          {showTable && (
            <div
              className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface"
              style={{ animation: "plans-fade-up .4s cubic-bezier(.16,1,.3,1) both" }}
            >
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-hover/50">
                    <th className="px-4 py-3 font-semibold text-text-primary">Feature</th>
                    {PLANS.map((plan) => (
                      <th
                        key={plan.id}
                        className={cn(
                          "px-4 py-3 text-center font-semibold",
                          plan.id === CURRENT_PLAN_ID ? "text-primary-500" : "text-text-primary"
                        )}
                      >
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_FEATURES.map((feat, idx) => (
                    <tr
                      key={feat.name}
                      className={cn("border-b border-border/50", idx % 2 === 0 && "bg-surface-hover/20")}
                    >
                      <td className="px-4 py-3 font-medium text-text-primary">{feat.name}</td>
                      {(["free", "starter", "pro", "enterprise"] as const).map((tier) => {
                        const val = feat[tier];
                        return (
                          <td key={tier} className="px-4 py-3 text-center">
                            {val === true ? (
                              <Check size={16} weight="bold" className="mx-auto text-primary-500" />
                            ) : val === false ? (
                              <X size={16} weight="bold" className="mx-auto text-text-muted/40" />
                            ) : (
                              <span className="text-sm text-text-secondary font-mono tabular-nums">{val}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
