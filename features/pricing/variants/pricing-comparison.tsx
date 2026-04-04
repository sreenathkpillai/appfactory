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

interface PricingComparisonProps {
  appName?: string;
}

type FeatureValue = boolean | string;

interface FeatureRow {
  label: string;
  free: FeatureValue;
  pro: FeatureValue;
  enterprise: FeatureValue;
}

interface FeatureCategory {
  name: string;
  rows: FeatureRow[];
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes fade-up{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes price-in{0%{opacity:0;transform:scale(.85)}100%{opacity:1;transform:scale(1)}}
@keyframes glow-pulse{0%,100%{opacity:.4}50%{opacity:.7}}`;

/* ------------------------------------------------------------------ */
/*  Plan data                                                          */
/* ------------------------------------------------------------------ */

const PLANS = [
  { id: "free", name: "Free", icon: <CurrencyDollar size={20} weight="duotone" />, monthly: 0, annual: 0, recommended: false },
  { id: "pro", name: "Pro", icon: <Lightning size={20} weight="duotone" />, monthly: 29, annual: 23, recommended: true },
  { id: "enterprise", name: "Enterprise", icon: <Crown size={20} weight="duotone" />, monthly: null, annual: null, recommended: false },
];

const CATEGORIES: FeatureCategory[] = [
  {
    name: "Core",
    rows: [
      { label: "Projects", free: "3", pro: "Unlimited", enterprise: "Unlimited" },
      { label: "Storage", free: "1 GB", pro: "50 GB", enterprise: "Unlimited" },
      { label: "Team members", free: "1", pro: "10", enterprise: "Unlimited" },
      { label: "API requests / mo", free: "1,000", pro: "100,000", enterprise: "Unlimited" },
    ],
  },
  {
    name: "Advanced",
    rows: [
      { label: "Custom domains", free: false, pro: true, enterprise: true },
      { label: "Advanced analytics", free: false, pro: true, enterprise: true },
      { label: "Webhooks", free: false, pro: true, enterprise: true },
      { label: "Custom integrations", free: false, pro: false, enterprise: true },
      { label: "White-label", free: false, pro: false, enterprise: true },
    ],
  },
  {
    name: "Support",
    rows: [
      { label: "Community forums", free: true, pro: true, enterprise: true },
      { label: "Email support", free: false, pro: true, enterprise: true },
      { label: "Priority support", free: false, pro: true, enterprise: true },
      { label: "Dedicated account manager", free: false, pro: false, enterprise: true },
      { label: "Custom SLA", free: false, pro: false, enterprise: true },
    ],
  },
  {
    name: "Security",
    rows: [
      { label: "SSL encryption", free: true, pro: true, enterprise: true },
      { label: "Two-factor auth", free: true, pro: true, enterprise: true },
      { label: "SSO / SAML", free: false, pro: false, enterprise: true },
      { label: "Audit logs", free: false, pro: true, enterprise: true },
      { label: "SOC 2 compliance", free: false, pro: false, enterprise: true },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Cell renderer                                                      */
/* ------------------------------------------------------------------ */

function CellValue({ value }: { value: FeatureValue }) {
  if (typeof value === "string") {
    return <span className="text-sm font-medium text-text-primary">{value}</span>;
  }
  if (value) {
    return <Check size={18} weight="bold" className="text-primary-500" />;
  }
  return <X size={18} weight="bold" className="text-text-muted/30" />;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Pricing Comparison
 *
 * Full feature comparison table with sticky header, grouped categories,
 * highlighted recommended column, and responsive horizontal scroll.
 * Uses Tailwind semantic tokens -- no hardcoded colors.
 *
 * Required wiring:
 * - design-system feature for color tokens and glass utilities
 */
export default function PricingComparison({ appName }: PricingComparisonProps) {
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
          className="absolute -top-40 right-1/4 h-[500px] w-[500px] rounded-full bg-primary-500/8 blur-3xl"
          style={{ animation: "glow-pulse 7s ease-in-out infinite" }}
        />
        <div
          className="absolute bottom-0 -left-20 h-[400px] w-[400px] rounded-full bg-secondary-500/8 blur-3xl"
          style={{ animation: "glow-pulse 9s ease-in-out infinite 3s" }}
        />
      </div>

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <div
          className="mb-16 text-center"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary-500/20 bg-primary-500/10 px-4 py-1.5 text-sm font-medium text-primary-500">
            <Rocket size={16} weight="duotone" />
            Compare plans
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
            Every feature,
            <span className="text-gradient"> side by side</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-text-secondary">
            Find the perfect plan by comparing every feature across all tiers.
          </p>
        </div>

        {/* Billing toggle */}
        <div
          data-testid="pricing-toggle"
          className="mb-10 flex items-center justify-center gap-4"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .1s both" }}
        >
          <span className={`text-sm font-medium transition-colors ${!annual ? "text-text-primary" : "text-text-muted"}`}>
            Monthly
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={annual}
            onClick={() => setAnnual(!annual)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:ring-offset-2 focus:ring-offset-surface ${annual ? "bg-primary-500" : "bg-border"}`}
          >
            <span
              className={`pointer-events-none inline-block transform rounded-full bg-surface shadow-lg ring-0 transition-transform ${annual ? "translate-x-5" : "translate-x-0.5"}`}
              style={{ width: 22, height: 22, marginTop: -0.5 }}
            />
          </button>
          <span className={`text-sm font-medium transition-colors ${annual ? "text-text-primary" : "text-text-muted"}`}>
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

        {/* Comparison table */}
        <div
          data-testid="pricing-table"
          className="overflow-x-auto rounded-2xl border border-border"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .2s both" }}
        >
          <table className="w-full min-w-[640px] border-collapse">
            {/* Sticky header */}
            <thead>
              <tr className="sticky top-0 z-10 bg-surface/95 backdrop-blur-sm">
                <th className="w-[40%] border-b border-border px-6 py-5 text-left text-sm font-medium text-text-muted">
                  Features
                </th>
                {PLANS.map((plan) => (
                  <th
                    key={plan.id}
                    data-testid={`pricing-column-${plan.id}`}
                    className={`w-[20%] border-b px-4 py-5 text-center ${plan.recommended ? "border-tertiary-500/20 bg-tertiary-500/5" : "border-border"}`}
                  >
                    <div className="flex flex-col items-center gap-1.5">
                      <div className={`flex items-center gap-1.5 text-sm font-bold ${plan.recommended ? "text-tertiary-500" : "text-text-primary"}`}>
                        {plan.icon}
                        {plan.name}
                      </div>
                      <div className="text-2xl font-extrabold text-text-primary">
                        {plan.monthly === null ? (
                          "Custom"
                        ) : (
                          <span key={annual ? "a" : "m"} style={{ animation: "price-in .3s cubic-bezier(.16,1,.3,1) both" }}>
                            ${annual ? plan.annual : plan.monthly}
                            <span className="text-sm font-normal text-text-muted">/mo</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {CATEGORIES.map((cat) => (
                <React.Fragment key={cat.name}>
                  {/* Category header */}
                  <tr>
                    <td
                      colSpan={4}
                      className="border-b border-border bg-surface-hover/50 px-6 py-3 text-xs font-bold uppercase tracking-wider text-text-muted"
                    >
                      {cat.name}
                    </td>
                  </tr>
                  {/* Feature rows */}
                  {cat.rows.map((row) => (
                    <tr key={row.label} className="group transition-colors hover:bg-surface-hover/30">
                      <td className="border-b border-border/50 px-6 py-3.5 text-sm text-text-secondary">
                        {row.label}
                      </td>
                      <td className="border-b border-border/50 px-4 py-3.5 text-center">
                        <div className="flex justify-center"><CellValue value={row.free} /></div>
                      </td>
                      <td className={`border-b px-4 py-3.5 text-center ${PLANS[1].recommended ? "border-tertiary-500/10 bg-tertiary-500/[.02]" : "border-border/50"}`}>
                        <div className="flex justify-center"><CellValue value={row.pro} /></div>
                      </td>
                      <td className="border-b border-border/50 px-4 py-3.5 text-center">
                        <div className="flex justify-center"><CellValue value={row.enterprise} /></div>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}

              {/* CTA row */}
              <tr>
                <td className="px-6 py-6" />
                <td className="px-4 py-6 text-center">
                  <button
                    type="button"
                    className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-primary transition-all hover:border-primary-500/40 hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  >
                    Get Started
                  </button>
                </td>
                <td className={`px-4 py-6 text-center ${PLANS[1].recommended ? "bg-tertiary-500/[.02]" : ""}`}>
                  <button
                    type="button"
                    className="rounded-xl bg-tertiary-500 px-5 py-2.5 text-sm font-semibold text-surface shadow-lg shadow-tertiary-500/25 transition-all hover:shadow-xl hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-tertiary-500/50"
                  >
                    Start Free Trial
                  </button>
                </td>
                <td className="px-4 py-6 text-center">
                  <button
                    type="button"
                    className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-primary transition-all hover:border-primary-500/40 hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  >
                    Contact Sales
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Trust line */}
        <p
          className="mt-10 text-center text-sm text-text-muted"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .5s both" }}
        >
          All plans include SSL, 99.9% uptime SLA, and GDPR compliance.
        </p>
      </div>
    </div>
  );
}
