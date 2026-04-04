"use client";

import * as React from "react";
import {
  Lightning,
  CreditCard,
  Receipt,
  Download,
  ArrowsClockwise,
  Crown,
  Warning,
  ShieldCheck,
  CloudArrowUp,
  Users,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface UsageMeter {
  label: string;
  current: number;
  limit: number;
  unit: string;
  icon: React.ReactNode;
  color: string;
  trackColor: string;
}

interface Invoice {
  id: string;
  date: string;
  amount: string;
  status: "paid" | "pending" | "failed";
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes sub-fade-up{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}
@keyframes sub-meter-fill{0%{width:0}100%{width:var(--fill)}}
@keyframes sub-glow-drift{0%,100%{opacity:.35;transform:translate(0,0)}50%{opacity:.6;transform:translate(10px,-10px)}}
@keyframes sub-ring-fill{0%{stroke-dashoffset:var(--circumference)}100%{stroke-dashoffset:var(--offset)}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const PLAN = {
  name: "Starter",
  price: "$12",
  cycle: "month",
  nextBilling: "May 1, 2026",
  status: "active" as const,
};

const USAGE_METERS: UsageMeter[] = [
  {
    label: "API Calls",
    current: 3200,
    limit: 5000,
    unit: "calls",
    icon: <Lightning size={18} weight="duotone" />,
    color: "text-primary-500",
    trackColor: "bg-primary-500",
  },
  {
    label: "Storage",
    current: 6.4,
    limit: 10,
    unit: "GB",
    icon: <CloudArrowUp size={18} weight="duotone" />,
    color: "text-secondary-500",
    trackColor: "bg-secondary-500",
  },
  {
    label: "Team Members",
    current: 3,
    limit: 5,
    unit: "seats",
    icon: <Users size={18} weight="duotone" />,
    color: "text-tertiary-500",
    trackColor: "bg-tertiary-500",
  },
];

const PAYMENT = {
  brand: "Visa",
  last4: "8291",
  expiry: "11/27",
};

const INVOICES: Invoice[] = [
  { id: "INV-2026-004", date: "Apr 1, 2026", amount: "$12.00", status: "paid" },
  { id: "INV-2026-003", date: "Mar 1, 2026", amount: "$12.00", status: "paid" },
  { id: "INV-2026-002", date: "Feb 1, 2026", amount: "$12.00", status: "paid" },
  { id: "INV-2026-001", date: "Jan 1, 2026", amount: "$12.00", status: "pending" },
  { id: "INV-2025-012", date: "Dec 1, 2025", amount: "$9.00", status: "paid" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function statusBadge(status: Invoice["status"]) {
  const map = {
    paid: "bg-primary-500/12 text-primary-600 dark:text-primary-400",
    pending: "bg-tertiary-500/12 text-tertiary-600 dark:text-tertiary-400",
    failed: "bg-red-500/12 text-red-600 dark:text-red-400",
  };
  return map[status];
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Subscriptions Overview
 *
 * Current subscription dashboard: plan card, ring usage meters,
 * payment method, billing history, upgrade banner, and cancel zone.
 */
export default function SubscriptionsOverview() {
  return (
    <div
      data-testid="subscriptions-page"
      className="relative min-h-screen overflow-hidden bg-surface px-4 py-12 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Ambient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-48 -right-48 h-[640px] w-[640px] rounded-full bg-primary-500/8 blur-3xl dark:bg-primary-500/5"
          style={{ animation: "sub-glow-drift 7s ease-in-out infinite" }}
        />
        <div
          className="absolute -bottom-48 -left-48 h-[520px] w-[520px] rounded-full bg-secondary-500/8 blur-3xl dark:bg-secondary-500/5"
          style={{ animation: "sub-glow-drift 9s ease-in-out infinite 3s" }}
        />
      </div>

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <div
          className="mb-10"
          style={{ animation: "sub-fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Subscription
          </h1>
          <p className="mt-2 text-text-secondary">
            Your plan, usage, and billing at a glance.
          </p>
        </div>

        {/* Current plan card */}
        <div
          data-testid="subscriptions-plan-card"
          className="mb-8 rounded-2xl border border-primary-500/20 bg-surface p-6 shadow-lg shadow-primary-500/5 dark:shadow-primary-500/3 sm:p-8"
          style={{ animation: "sub-fade-up .6s cubic-bezier(.16,1,.3,1) .08s both" }}
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-primary-500">
                <Lightning size={24} weight="duotone" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-text-primary">
                    {PLAN.name} Plan
                  </h2>
                  <span className="rounded-full bg-primary-500/12 px-2.5 py-0.5 text-xs font-semibold text-primary-600 dark:text-primary-400">
                    Active
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-text-secondary">
                  <span className="font-mono tabular-nums font-semibold text-text-primary">
                    {PLAN.price}
                  </span>
                  /{PLAN.cycle} &middot; Next billing {PLAN.nextBilling}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                data-testid="subscriptions-upgrade-banner"
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-500/50"
              >
                <Crown size={16} weight="duotone" />
                Upgrade Plan
              </button>
            </div>
          </div>
        </div>

        {/* Usage meters — ring style */}
        <div
          data-testid="subscriptions-usage-section"
          className="mb-8 rounded-2xl border border-border bg-surface p-6 sm:p-8"
          style={{ animation: "sub-fade-up .6s cubic-bezier(.16,1,.3,1) .16s both" }}
        >
          <h3 className="mb-6 flex items-center gap-2 text-lg font-bold text-text-primary">
            <ArrowsClockwise size={20} weight="duotone" className="text-secondary-500" />
            Current Usage
          </h3>
          <div className="grid gap-6 sm:grid-cols-3">
            {USAGE_METERS.map((meter, idx) => {
              const pct = Math.round((meter.current / meter.limit) * 100);
              const r = 36;
              const circ = 2 * Math.PI * r;
              const offset = circ - (pct / 100) * circ;
              const isHigh = pct >= 80;
              return (
                <div
                  key={meter.label}
                  className="flex items-center gap-5 rounded-xl border border-border bg-surface-hover/50 p-4 transition-all duration-200 hover:border-primary-500/20 hover:shadow-md hover:shadow-primary-500/5"
                  style={{
                    animation: `sub-fade-up .5s cubic-bezier(.16,1,.3,1) ${0.2 + idx * 0.08}s both`,
                  }}
                >
                  <div className="relative flex-shrink-0">
                    <svg width="84" height="84" viewBox="0 0 84 84">
                      <circle
                        cx="42"
                        cy="42"
                        r={r}
                        fill="none"
                        strokeWidth="6"
                        className="stroke-border/60"
                      />
                      <circle
                        cx="42"
                        cy="42"
                        r={r}
                        fill="none"
                        strokeWidth="6"
                        strokeLinecap="round"
                        className={cn(
                          isHigh ? "stroke-tertiary-500" : "stroke-primary-500",
                          idx === 1 && !isHigh && "stroke-secondary-500",
                          idx === 2 && !isHigh && "stroke-tertiary-500"
                        )}
                        style={{
                          "--circumference": circ,
                          "--offset": offset,
                          strokeDasharray: circ,
                          strokeDashoffset: offset,
                          transform: "rotate(-90deg)",
                          transformOrigin: "center",
                          animation: `sub-ring-fill .9s cubic-bezier(.16,1,.3,1) ${0.3 + idx * 0.1}s both`,
                        } as React.CSSProperties}
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-text-primary font-mono tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div>
                    <div className={cn("mb-1", meter.color)}>{meter.icon}</div>
                    <p className="text-sm font-semibold text-text-primary">{meter.label}</p>
                    <p className="text-xs text-text-muted">
                      <span className="font-mono tabular-nums">
                        {meter.current.toLocaleString()}
                      </span>{" "}
                      / {meter.limit.toLocaleString()} {meter.unit}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Two-column: Payment method + Billing history */}
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Payment method */}
          <div
            data-testid="subscriptions-payment-method"
            className="rounded-2xl border border-border bg-surface p-6 lg:col-span-2"
            style={{ animation: "sub-fade-up .6s cubic-bezier(.16,1,.3,1) .28s both" }}
          >
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-text-primary">
              <CreditCard size={20} weight="duotone" className="text-primary-500" />
              Payment Method
            </h3>
            <div className="rounded-xl border border-border bg-surface-hover/50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-14 items-center justify-center rounded-lg border border-border bg-surface text-xs font-bold text-text-primary">
                  {PAYMENT.brand}
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary font-mono tabular-nums">
                    &bull;&bull;&bull;&bull; {PAYMENT.last4}
                  </p>
                  <p className="text-xs text-text-muted">Expires {PAYMENT.expiry}</p>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-all duration-200 hover:border-primary-500/30 hover:bg-surface-hover active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              Update
            </button>
          </div>

          {/* Billing history */}
          <div
            data-testid="subscriptions-billing-history"
            className="rounded-2xl border border-border bg-surface p-6 lg:col-span-3"
            style={{ animation: "sub-fade-up .6s cubic-bezier(.16,1,.3,1) .36s both" }}
          >
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-text-primary">
              <Receipt size={20} weight="duotone" className="text-secondary-500" />
              Billing History
            </h3>
            <div className="space-y-2.5">
              {INVOICES.map((inv, idx) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface-hover/50 p-3.5 transition-all duration-200 hover:border-primary-500/20 hover:shadow-sm"
                  style={{
                    animation: `sub-fade-up .4s cubic-bezier(.16,1,.3,1) ${0.4 + idx * 0.06}s both`,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <Receipt size={16} weight="duotone" className="hidden text-text-muted sm:block" />
                    <div>
                      <p className="text-sm font-medium text-text-primary">{inv.id}</p>
                      <p className="text-xs text-text-muted">{inv.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-text-primary font-mono tabular-nums">
                      {inv.amount}
                    </span>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", statusBadge(inv.status))}>
                      {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                    </span>
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-primary-500/10 hover:text-primary-500"
                      aria-label={`Download invoice ${inv.id}`}
                    >
                      <Download size={16} weight="bold" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upgrade CTA banner */}
        <div
          className="mt-8 rounded-2xl border border-primary-500/20 bg-gradient-to-r from-primary-500/8 via-secondary-500/6 to-tertiary-500/8 p-6 dark:from-primary-500/5 dark:via-secondary-500/4 dark:to-tertiary-500/5 sm:p-8"
          style={{ animation: "sub-fade-up .6s cubic-bezier(.16,1,.3,1) .44s both" }}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500/15 text-primary-500">
                <ShieldCheck size={22} weight="duotone" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary">
                  Unlock more with Pro
                </h3>
                <p className="text-sm text-text-secondary">
                  Get unlimited API calls, 50 GB storage, and priority support.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              <Crown size={16} weight="duotone" />
              Upgrade to Pro
            </button>
          </div>
        </div>

        {/* Danger zone — cancel */}
        <div
          className="mt-8 rounded-2xl border border-border bg-surface p-6"
          style={{ animation: "sub-fade-up .6s cubic-bezier(.16,1,.3,1) .52s both" }}
        >
          <div className="flex items-center gap-3">
            <Warning size={18} weight="duotone" className="text-red-500 dark:text-red-400" />
            <p className="text-sm text-text-secondary">
              Need to cancel?{" "}
              <button
                data-testid="subscriptions-cancel-link"
                type="button"
                className="font-medium text-red-600 underline decoration-red-600/30 underline-offset-2 transition-colors hover:text-red-500 hover:decoration-red-500/50 dark:text-red-400 dark:decoration-red-400/30 dark:hover:text-red-300"
              >
                Cancel your subscription
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
