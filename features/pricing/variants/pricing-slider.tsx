"use client";

import * as React from "react";
import {
  Check,
  CurrencyDollar,
  Lightning,
  Crown,
  Rocket,
  Users,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PricingSliderProps {
  appName?: string;
}

interface Tier {
  name: string;
  minUsers: number;
  basePrice: number;
  perUser: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  features: string[];
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes fade-up{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes price-in{0%{opacity:0;transform:scale(.85)}100%{opacity:1;transform:scale(1)}}
@keyframes glow-pulse{0%,100%{opacity:.4}50%{opacity:.7}}
@keyframes badge-pop{0%{opacity:0;transform:scale(.6)}50%{transform:scale(1.1)}100%{opacity:1;transform:scale(1)}}
@keyframes slide-track{0%{box-shadow:0 0 0 0 var(--color-primary-500,#6366f1)}100%{box-shadow:0 0 12px 2px var(--color-primary-500,#6366f1)}}`;

/* ------------------------------------------------------------------ */
/*  Tier data                                                          */
/* ------------------------------------------------------------------ */

const TIERS: Tier[] = [
  {
    name: "Starter",
    minUsers: 1,
    basePrice: 0,
    perUser: 0,
    icon: <CurrencyDollar size={20} weight="duotone" />,
    color: "text-primary-500",
    bgColor: "bg-primary-500/10",
    features: [
      "Up to 5 users",
      "Basic dashboard",
      "Community support",
      "1 GB storage",
    ],
  },
  {
    name: "Growth",
    minUsers: 6,
    basePrice: 49,
    perUser: 8,
    icon: <Lightning size={20} weight="duotone" />,
    color: "text-secondary-500",
    bgColor: "bg-secondary-500/10",
    features: [
      "Everything in Starter",
      "Advanced analytics",
      "Priority email support",
      "25 GB storage",
      "Custom domains",
      "Webhooks & API access",
    ],
  },
  {
    name: "Scale",
    minUsers: 26,
    basePrice: 199,
    perUser: 6,
    icon: <Crown size={20} weight="duotone" />,
    color: "text-tertiary-500",
    bgColor: "bg-tertiary-500/10",
    features: [
      "Everything in Growth",
      "Unlimited storage",
      "Dedicated account manager",
      "SSO & SAML",
      "Audit logs",
      "Custom SLA",
      "White-label option",
    ],
  },
];

const MIN_USERS = 1;
const MAX_USERS = 100;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getTier(users: number): Tier {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (users >= TIERS[i].minUsers) return TIERS[i];
  }
  return TIERS[0];
}

function getPrice(users: number): number {
  const tier = getTier(users);
  if (tier.perUser === 0) return 0;
  const extra = Math.max(0, users - tier.minUsers);
  return tier.basePrice + extra * tier.perUser;
}

function getUnlockedTiers(users: number): Tier[] {
  return TIERS.filter((t) => users >= t.minUsers);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Pricing Slider
 *
 * Usage-based pricing with an interactive slider for user count,
 * dynamic price calculation, tier-based feature unlocks with
 * visual progression badges. "Calculate your price" feel.
 * Uses Tailwind semantic tokens -- no hardcoded colors.
 *
 * Required wiring:
 * - design-system feature for color tokens and glass utilities
 */
export default function PricingSlider({ appName }: PricingSliderProps) {
  const [users, setUsers] = React.useState(10);
  const currentTier = getTier(users);
  const price = getPrice(users);
  const unlocked = getUnlockedTiers(users);
  const pct = ((users - MIN_USERS) / (MAX_USERS - MIN_USERS)) * 100;

  return (
    <div
      data-testid="pricing-page"
      className="relative min-h-screen overflow-hidden bg-surface px-4 py-24 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-32 left-1/3 h-[500px] w-[500px] rounded-full bg-primary-500/8 blur-3xl"
          style={{ animation: "glow-pulse 7s ease-in-out infinite" }}
        />
        <div
          className="absolute -bottom-32 right-1/4 h-[400px] w-[400px] rounded-full bg-tertiary-500/8 blur-3xl"
          style={{ animation: "glow-pulse 9s ease-in-out infinite 2s" }}
        />
      </div>

      <div className="relative mx-auto max-w-3xl">
        {/* Header */}
        <div
          className="mb-16 text-center"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary-500/20 bg-primary-500/10 px-4 py-1.5 text-sm font-medium text-primary-500">
            <Rocket size={16} weight="duotone" />
            Usage-based pricing
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
            Calculate
            <span className="text-gradient"> your price</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-text-secondary">
            Slide to match your team size. Pay only for what you use.
          </p>
        </div>

        {/* Slider card */}
        <div
          className="rounded-2xl border border-border bg-surface p-8 shadow-lg sm:p-10"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .15s both" }}
        >
          {/* User count label */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-text-secondary">
              <Users size={18} weight="duotone" className="text-primary-500" />
              How many users?
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-text-primary">{users}</span>
              <span className="text-sm text-text-muted">users</span>
            </div>
          </div>

          {/* Range slider */}
          <div data-testid="pricing-slider" className="relative mb-8">
            {/* Track background */}
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary-500 via-secondary-500 to-tertiary-500 transition-all duration-150"
                style={{ width: `${pct}%` }}
              />
            </div>
            {/* Native range input */}
            <input
              type="range"
              min={MIN_USERS}
              max={MAX_USERS}
              value={users}
              onChange={(e) => setUsers(Number(e.target.value))}
              className="absolute inset-0 h-2.5 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary-500 [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:shadow-md [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary-500 [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:shadow-md"
              aria-label="Number of users"
            />
            {/* Tier threshold markers */}
            <div className="mt-3 flex justify-between text-xs text-text-muted">
              <span>{MIN_USERS}</span>
              {TIERS.slice(1).map((t) => (
                <span
                  key={t.name}
                  className="flex flex-col items-center"
                  style={{ position: "absolute", left: `${((t.minUsers - MIN_USERS) / (MAX_USERS - MIN_USERS)) * 100}%`, transform: "translateX(-50%)" }}
                >
                  <span className={`h-2.5 w-px ${users >= t.minUsers ? "bg-primary-500" : "bg-border"}`} />
                  <span className={users >= t.minUsers ? "font-medium text-text-secondary" : ""}>{t.minUsers}</span>
                </span>
              ))}
              <span>{MAX_USERS}</span>
            </div>
          </div>

          {/* Price display */}
          <div
            data-testid="pricing-price-display"
            className="mb-8 flex flex-col items-center justify-center gap-1 rounded-xl border border-border bg-surface-hover/50 py-6"
          >
            <div className="flex items-center gap-2 text-sm text-text-muted">
              <div className={`flex items-center gap-1 ${currentTier.color}`}>
                {currentTier.icon}
                <span className="font-semibold">{currentTier.name}</span>
              </div>
              plan
            </div>
            <div className="flex items-baseline gap-1">
              <span
                key={price}
                className="text-5xl font-extrabold text-text-primary"
                style={{ animation: "price-in .3s cubic-bezier(.16,1,.3,1) both" }}
              >
                ${price}
              </span>
              <span className="text-text-muted">/mo</span>
            </div>
            {price > 0 && (
              <span className="text-xs text-text-muted">
                ${(price / users).toFixed(2)} per user / month
              </span>
            )}
          </div>

          {/* Tier progression badges */}
          <div className="mb-8 flex items-center justify-center gap-3">
            {TIERS.map((tier) => {
              const active = unlocked.includes(tier);
              return (
                <div
                  key={tier.name}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? `${tier.bgColor} ${tier.color}`
                      : "bg-border/50 text-text-muted/40"
                  }`}
                  style={active ? { animation: "badge-pop .35s cubic-bezier(.16,1,.3,1) both" } : undefined}
                >
                  {tier.icon}
                  {tier.name}
                  {currentTier.name === tier.name && (
                    <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-current" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Feature list for current tier */}
          <div data-testid="pricing-features" className="mb-8">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-text-muted">
              What&apos;s included
            </h3>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {currentTier.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check
                    size={16}
                    weight="bold"
                    className={`mt-0.5 shrink-0 ${currentTier.color}`}
                  />
                  <span className="text-sm text-text-secondary">{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA */}
          <button
            data-testid="pricing-cta"
            type="button"
            className="w-full rounded-xl bg-tertiary-500 px-6 py-3.5 text-sm font-semibold text-surface shadow-lg shadow-tertiary-500/25 transition-all hover:shadow-xl hover:shadow-tertiary-500/30 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-tertiary-500/50"
          >
            {price === 0 ? "Get Started Free" : `Start with ${currentTier.name} Plan`}
          </button>
        </div>

        {/* Trust line */}
        <p
          className="mt-10 text-center text-sm text-text-muted"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .5s both" }}
        >
          Free forever for small teams. Upgrade or downgrade anytime.
        </p>
      </div>
    </div>
  );
}
