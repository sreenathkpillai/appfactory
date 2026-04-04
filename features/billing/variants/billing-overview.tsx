"use client";

import * as React from "react";
import {
  CreditCard,
  Receipt,
  ArrowsClockwise,
  Lightning,
  Crown,
  Download,
  Plus,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface UsageMeter {
  label: string;
  current: number;
  limit: number;
  unit: string;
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
@keyframes fade-up{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes meter-fill{0%{width:0}100%{width:var(--fill)}}
@keyframes glow-pulse{0%,100%{opacity:.4}50%{opacity:.7}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const CURRENT_PLAN = {
  name: "Pro",
  price: "$29",
  cycle: "month",
  nextBilling: "May 1, 2026",
  icon: <Lightning size={24} weight="duotone" />,
};

const USAGE: UsageMeter[] = [
  { label: "API Calls", current: 8420, limit: 10000, unit: "calls" },
  { label: "Storage", current: 32, limit: 50, unit: "GB" },
  { label: "Team Members", current: 7, limit: 10, unit: "seats" },
];

const PAYMENT_METHOD = {
  brand: "Visa",
  last4: "4242",
  expiry: "09/27",
};

const INVOICES: Invoice[] = [
  { id: "INV-2026-003", date: "Apr 1, 2026", amount: "$29.00", status: "paid" },
  { id: "INV-2026-002", date: "Mar 1, 2026", amount: "$29.00", status: "paid" },
  { id: "INV-2026-001", date: "Feb 1, 2026", amount: "$29.00", status: "paid" },
  { id: "INV-2025-012", date: "Jan 1, 2026", amount: "$23.00", status: "paid" },
  { id: "INV-2025-011", date: "Dec 1, 2025", amount: "$23.00", status: "pending" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function statusColor(status: Invoice["status"]) {
  switch (status) {
    case "paid":
      return "bg-primary-500/15 text-primary-500";
    case "pending":
      return "bg-tertiary-500/15 text-tertiary-500";
    case "failed":
      return "bg-error/10 text-error";
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Billing Overview
 *
 * Full billing dashboard: current plan, usage meters, payment method,
 * and recent invoices in a single view.
 * Uses Tailwind semantic tokens -- no hardcoded colors.
 *
 * Required wiring:
 * - design-system feature for color tokens and glass utilities
 */
export default function BillingOverview() {
  return (
    <div
      data-testid="billing-page"
      className="relative min-h-screen overflow-hidden bg-surface px-4 py-12 sm:px-6 lg:px-8"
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

      <div className="relative mx-auto max-w-5xl">
        {/* Page header */}
        <div
          className="mb-10"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Billing & Subscription
          </h1>
          <p className="mt-2 text-text-secondary">
            Manage your plan, payment method, and invoices.
          </p>
        </div>

        {/* Current plan card */}
        <div
          data-testid="billing-plan-card"
          className="mb-8 rounded-2xl border border-primary-500/20 bg-surface p-6 shadow-lg shadow-primary-500/5 sm:p-8"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .1s both" }}
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-primary-500">
                {CURRENT_PLAN.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-text-primary">
                    {CURRENT_PLAN.name} Plan
                  </h2>
                  <span className="rounded-full bg-primary-500/15 px-2.5 py-0.5 text-xs font-semibold text-primary-500">
                    Active
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-text-secondary">
                  <span className="font-semibold text-text-primary">
                    {CURRENT_PLAN.price}
                  </span>
                  /{CURRENT_PLAN.cycle} &middot; Next billing{" "}
                  {CURRENT_PLAN.nextBilling}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                data-testid="billing-upgrade-btn"
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-surface shadow-lg shadow-primary-500/25 transition-all hover:shadow-xl hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
              >
                <Crown size={16} weight="duotone" />
                Upgrade
              </button>
              <button
                data-testid="billing-cancel-btn"
                type="button"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-secondary transition-all hover:border-error/40 hover:text-error focus:outline-none focus:ring-2 focus:ring-primary-500/50"
              >
                Cancel Plan
              </button>
            </div>
          </div>
        </div>

        {/* Usage meters */}
        <div
          data-testid="billing-usage-section"
          className="mb-8 rounded-2xl border border-border bg-surface p-6 sm:p-8"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .2s both" }}
        >
          <h3 className="mb-6 flex items-center gap-2 text-lg font-bold text-text-primary">
            <ArrowsClockwise size={20} weight="duotone" className="text-secondary-500" />
            Current Usage
          </h3>
          <div className="grid gap-6 sm:grid-cols-3">
            {USAGE.map((meter) => {
              const pct = Math.round((meter.current / meter.limit) * 100);
              const isHigh = pct >= 80;
              return (
                <div key={meter.label}>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-sm font-medium text-text-secondary">
                      {meter.label}
                    </span>
                    <span className="text-xs text-text-muted">
                      {meter.current.toLocaleString()} / {meter.limit.toLocaleString()}{" "}
                      {meter.unit}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-border/50">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isHigh
                          ? "bg-tertiary-500"
                          : "bg-primary-500"
                      }`}
                      style={
                        {
                          "--fill": `${pct}%`,
                          width: `${pct}%`,
                          animation: "meter-fill .8s cubic-bezier(.16,1,.3,1) both",
                        } as React.CSSProperties
                      }
                    />
                  </div>
                  <p className="mt-1 text-right text-xs font-medium text-text-muted">
                    {pct}%
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Two-column: Payment method + Recent invoices */}
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Payment method */}
          <div
            data-testid="billing-payment-method"
            className="rounded-2xl border border-border bg-surface p-6 lg:col-span-2"
            style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .3s both" }}
          >
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-text-primary">
              <CreditCard size={20} weight="duotone" className="text-primary-500" />
              Payment Method
            </h3>
            <div className="rounded-xl border border-border bg-surface-hover p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-14 items-center justify-center rounded-lg border border-border bg-surface text-xs font-bold text-text-primary">
                    {PAYMENT_METHOD.brand}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull;{" "}
                      &bull;&bull;&bull;&bull; {PAYMENT_METHOD.last4}
                    </p>
                    <p className="text-xs text-text-muted">
                      Expires {PAYMENT_METHOD.expiry}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-all hover:border-primary-500/40 hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              <Plus size={16} weight="bold" />
              Update Payment Method
            </button>
          </div>

          {/* Recent invoices */}
          <div
            data-testid="billing-invoices-list"
            className="rounded-2xl border border-border bg-surface p-6 lg:col-span-3"
            style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .4s both" }}
          >
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-text-primary">
              <Receipt size={20} weight="duotone" className="text-secondary-500" />
              Recent Invoices
            </h3>
            <div className="space-y-3">
              {INVOICES.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface-hover p-3.5 transition-colors hover:border-primary-500/20"
                >
                  <div className="flex items-center gap-3">
                    <div className="hidden sm:block">
                      <Receipt
                        size={18}
                        weight="duotone"
                        className="text-text-muted"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary">
                        {inv.id}
                      </p>
                      <p className="text-xs text-text-muted">{inv.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-text-primary">
                      {inv.amount}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(
                        inv.status
                      )}`}
                    >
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
      </div>
    </div>
  );
}
