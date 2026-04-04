"use client";

import * as React from "react";
import {
  CreditCard,
  Lock,
  ShieldCheck,
  Tag,
  Check,
  ArrowRight,
  Confetti,
  SpinnerGap,
  Receipt,
  MapPin,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes chk-fade-up{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}
@keyframes chk-glow{0%,100%{opacity:.3}50%{opacity:.55}}
@keyframes chk-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
@keyframes chk-confetti-pop{0%{opacity:0;transform:scale(.5)}50%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
@keyframes chk-confetti-drift{0%{opacity:1;transform:translateY(0) rotate(0deg)}100%{opacity:0;transform:translateY(120px) rotate(360deg)}}
@keyframes chk-check-draw{0%{stroke-dashoffset:24}100%{stroke-dashoffset:0}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const SELECTED_PLAN = {
  name: "Pro",
  monthlyPrice: 39,
  annualPrice: 32,
  cycle: "annual" as const,
  features: [
    "Unlimited projects",
    "50,000 API calls/mo",
    "50 GB storage",
    "25 team members",
    "Custom domain",
    "Priority support",
  ],
};

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function FormField({
  label,
  id,
  placeholder,
  type = "text",
  className,
  maxLength,
}: {
  label: string;
  id: string;
  placeholder: string;
  type?: string;
  className?: string;
  maxLength?: number;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text-primary">
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-text-primary placeholder-text-muted/60 transition-all duration-200 focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 hover:border-primary-500/30 dark:bg-surface-hover/30"
      />
    </div>
  );
}

function ConfettiParticle({ delay, x, color }: { delay: number; x: number; color: string }) {
  return (
    <div
      className="absolute top-1/3 h-2 w-2 rounded-sm"
      style={{
        left: `${x}%`,
        backgroundColor: color,
        animation: `chk-confetti-drift 1.8s cubic-bezier(.16,1,.3,1) ${delay}s both`,
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Subscriptions Checkout
 *
 * Checkout flow with order summary, payment form, promo code,
 * billing address, terms, and animated success state.
 */
export default function SubscriptionsCheckout() {
  const [promo, setPromo] = React.useState("");
  const [promoApplied, setPromoApplied] = React.useState(false);
  const [termsAccepted, setTermsAccepted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);

  const basePrice = SELECTED_PLAN.cycle === "annual" ? SELECTED_PLAN.annualPrice : SELECTED_PLAN.monthlyPrice;
  const discount = promoApplied ? Math.round(basePrice * 0.1 * 100) / 100 : 0;
  const total = basePrice - discount;

  function handleApplyPromo() {
    if (promo.trim().length > 0) {
      setPromoApplied(true);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!termsAccepted) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 2000);
  }

  /* ---- Success state ---- */
  if (success) {
    const confettiColors = [
      "var(--color-primary-400, #60a5fa)",
      "var(--color-secondary-400, #a78bfa)",
      "var(--color-tertiary-400, #fb923c)",
      "var(--color-primary-300, #93c5fd)",
      "var(--color-secondary-300, #c4b5fd)",
    ];
    return (
      <div
        data-testid="subscriptions-success-state"
        className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface px-4"
      >
        <style dangerouslySetInnerHTML={{ __html: KF }} />

        {/* Confetti particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => (
            <ConfettiParticle
              key={i}
              delay={0.1 + i * 0.08}
              x={4 + (i * 4) % 92}
              color={confettiColors[i % confettiColors.length]}
            />
          ))}
        </div>

        <div
          className="relative z-10 text-center"
          style={{ animation: "chk-confetti-pop .7s cubic-bezier(.16,1,.3,1) both" }}
        >
          {/* Check circle */}
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary-500/15">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="20" r="18" className="stroke-primary-500" strokeWidth="2.5" fill="none" />
              <path
                d="M12 20l6 6 10-12"
                className="stroke-primary-500"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                style={{
                  strokeDasharray: 24,
                  strokeDashoffset: 0,
                  animation: "chk-check-draw .5s cubic-bezier(.16,1,.3,1) .4s both",
                }}
              />
            </svg>
          </div>
          <div className="mb-2 flex items-center justify-center gap-2 text-primary-500">
            <Confetti size={22} weight="duotone" />
          </div>
          <h2 className="text-2xl font-bold text-text-primary sm:text-3xl">
            Welcome to Pro!
          </h2>
          <p className="mx-auto mt-3 max-w-md text-text-secondary">
            Your subscription is active. You now have access to all Pro features
            including unlimited projects, priority support, and custom domains.
          </p>
          <button
            type="button"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-500/50"
          >
            Go to Dashboard
            <ArrowRight size={16} weight="bold" />
          </button>
        </div>
      </div>
    );
  }

  /* ---- Checkout form ---- */
  return (
    <div
      data-testid="subscriptions-checkout-page"
      className="relative min-h-screen overflow-hidden bg-surface px-4 py-12 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Ambient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 right-1/4 h-[500px] w-[500px] rounded-full bg-primary-500/8 blur-3xl dark:bg-primary-500/5"
          style={{ animation: "chk-glow 7s ease-in-out infinite" }}
        />
      </div>

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <div
          className="mb-10"
          style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-2 text-text-secondary">
            Complete your subscription to {SELECTED_PLAN.name}.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-8 lg:grid-cols-5">
            {/* Left: Payment form */}
            <div className="space-y-6 lg:col-span-3">
              {/* Payment details */}
              <div
                data-testid="subscriptions-payment-form"
                className="rounded-2xl border border-border bg-surface p-6"
                style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) .08s both" }}
              >
                <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-text-primary">
                  <CreditCard size={20} weight="duotone" className="text-primary-500" />
                  Payment Details
                </h3>
                <div className="space-y-4">
                  <FormField label="Name on Card" id="card-name" placeholder="Jane Smith" />
                  <FormField label="Card Number" id="card-number" placeholder="4242 4242 4242 4242" maxLength={19} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="Expiry" id="card-expiry" placeholder="MM/YY" maxLength={5} />
                    <FormField label="CVC" id="card-cvc" placeholder="123" type="password" maxLength={4} />
                  </div>
                </div>
              </div>

              {/* Billing address */}
              <div
                data-testid="subscriptions-billing-address"
                className="rounded-2xl border border-border bg-surface p-6"
                style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) .16s both" }}
              >
                <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-text-primary">
                  <MapPin size={20} weight="duotone" className="text-secondary-500" />
                  Billing Address
                </h3>
                <div className="space-y-4">
                  <FormField label="Address Line 1" id="addr-1" placeholder="123 Main St" />
                  <FormField label="Address Line 2" id="addr-2" placeholder="Suite 400 (optional)" />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="City" id="addr-city" placeholder="San Francisco" />
                    <FormField label="State / Region" id="addr-state" placeholder="CA" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="ZIP / Postal Code" id="addr-zip" placeholder="94105" />
                    <FormField label="Country" id="addr-country" placeholder="United States" />
                  </div>
                </div>
              </div>

              {/* Promo code */}
              <div
                data-testid="subscriptions-promo-input"
                className="rounded-2xl border border-border bg-surface p-6"
                style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) .24s both" }}
              >
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-text-primary">
                  <Tag size={18} weight="duotone" className="text-tertiary-500" />
                  Promo Code
                </h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={promo}
                    onChange={(e) => setPromo(e.target.value)}
                    placeholder="Enter code"
                    disabled={promoApplied}
                    className="flex-1 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-text-primary placeholder-text-muted/60 transition-all duration-200 focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:opacity-50 dark:bg-surface-hover/30"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={promoApplied || promo.trim().length === 0}
                    className={cn(
                      "rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-500/50",
                      promoApplied
                        ? "bg-primary-500/12 text-primary-600 dark:text-primary-400"
                        : "border border-border bg-surface text-text-primary hover:border-primary-500/30 hover:bg-surface-hover disabled:opacity-40"
                    )}
                  >
                    {promoApplied ? (
                      <span className="flex items-center gap-1.5">
                        <Check size={14} weight="bold" /> Applied
                      </span>
                    ) : (
                      "Apply"
                    )}
                  </button>
                </div>
                {promoApplied && (
                  <p className="mt-2 text-xs text-primary-600 dark:text-primary-400">
                    10% discount applied to your subscription.
                  </p>
                )}
              </div>

              {/* Terms */}
              <div
                style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) .32s both" }}
              >
                <label
                  data-testid="subscriptions-terms-checkbox"
                  className="flex cursor-pointer items-start gap-3"
                >
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-border text-primary-500 focus:ring-2 focus:ring-primary-500/50"
                  />
                  <span className="text-sm text-text-secondary">
                    I agree to the{" "}
                    <span className="font-medium text-primary-500 underline underline-offset-2">Terms of Service</span>
                    {" "}and{" "}
                    <span className="font-medium text-primary-500 underline underline-offset-2">Privacy Policy</span>.
                  </span>
                </label>
              </div>

              {/* Submit */}
              <button
                data-testid="subscriptions-submit-btn"
                type="submit"
                disabled={!termsAccepted || loading}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50",
                  termsAccepted && !loading
                    ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110 active:scale-[0.98]"
                    : "cursor-not-allowed bg-primary-500/40 text-white/70"
                )}
                style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) .36s both" }}
              >
                {loading ? (
                  <>
                    <SpinnerGap size={18} weight="bold" style={{ animation: "chk-spin .8s linear infinite" }} />
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock size={16} weight="duotone" />
                    Subscribe &middot;{" "}
                    <span className="font-mono tabular-nums">${total.toFixed(2)}</span>/mo
                  </>
                )}
              </button>
            </div>

            {/* Right: Order summary sidebar */}
            <div className="lg:col-span-2">
              <div
                data-testid="subscriptions-order-summary"
                className="sticky top-8 space-y-6"
              >
                {/* Plan summary */}
                <div
                  className="rounded-2xl border border-border bg-surface p-6"
                  style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) .12s both" }}
                >
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-text-primary">
                    <Receipt size={20} weight="duotone" className="text-primary-500" />
                    Order Summary
                  </h3>

                  <div className="mb-4 rounded-xl border border-primary-500/20 bg-primary-500/5 p-4 dark:bg-primary-500/3">
                    <p className="text-base font-bold text-text-primary">
                      {SELECTED_PLAN.name} Plan
                    </p>
                    <p className="mt-0.5 text-xs text-text-muted capitalize">
                      Billed {SELECTED_PLAN.cycle}ly
                    </p>
                  </div>

                  <ul className="mb-5 space-y-2">
                    {SELECTED_PLAN.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-sm text-text-secondary">
                        <Check size={14} weight="bold" className="mt-0.5 flex-shrink-0 text-primary-500" />
                        {feat}
                      </li>
                    ))}
                  </ul>

                  {/* Price breakdown */}
                  <div className="space-y-2 border-t border-border pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">Subtotal</span>
                      <span className="font-medium text-text-primary font-mono tabular-nums">
                        ${basePrice.toFixed(2)}/mo
                      </span>
                    </div>
                    {promoApplied && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-primary-600 dark:text-primary-400">Promo discount</span>
                        <span className="font-medium text-primary-600 dark:text-primary-400 font-mono tabular-nums">
                          -${discount.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-border pt-2">
                      <span className="text-base font-bold text-text-primary">Total</span>
                      <span className="text-lg font-bold text-text-primary font-mono tabular-nums">
                        ${total.toFixed(2)}/mo
                      </span>
                    </div>
                  </div>
                </div>

                {/* Security badges */}
                <div
                  className="rounded-2xl border border-border bg-surface p-5"
                  style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) .2s both" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500/10 text-primary-500">
                      <ShieldCheck size={20} weight="duotone" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">Secure Checkout</p>
                      <p className="text-xs text-text-muted">256-bit SSL encryption</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary-500/10 text-secondary-500">
                      <Lock size={20} weight="duotone" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">PCI Compliant</p>
                      <p className="text-xs text-text-muted">Your data is protected</p>
                    </div>
                  </div>
                </div>

                {/* Money-back guarantee */}
                <div
                  className="rounded-2xl border border-primary-500/15 bg-primary-500/5 p-4 text-center dark:bg-primary-500/3"
                  style={{ animation: "chk-fade-up .6s cubic-bezier(.16,1,.3,1) .28s both" }}
                >
                  <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                    30-Day Money-Back Guarantee
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    Not satisfied? Get a full refund within 30 days, no questions asked.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
