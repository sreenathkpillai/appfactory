"use client";

import * as React from "react";
import {
  Buildings,
  CaretDown,
  Check,
  CreditCard,
  Crown,
  Download,
  Lightning,
  Minus,
  PencilSimple,
  Plus,
  Receipt,
  Sparkle,
  Users,
  Warning,
  ChartPie,
  ArrowUp,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface OrgBilling {
  id: string;
  name: string;
  avatar: string;
  plan: string;
  pricePerSeat: number;
  seats: number;
  usedSeats: number;
  nextBilling: string;
}

interface Invoice {
  id: string;
  date: string;
  amount: string;
  status: "paid" | "pending" | "overdue";
}

interface CostAllocation {
  department: string;
  seats: number;
  cost: string;
  color: string;
}

interface BillingAlert {
  id: string;
  type: "warning" | "info";
  message: string;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes tb-fade-up{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes tb-fill{0%{width:0}100%{width:var(--fill)}}
@keyframes tb-pulse-glow{0%,100%{box-shadow:0 0 0 0 rgba(var(--color-primary-500-rgb,99,102,241),.15)}50%{box-shadow:0 0 20px 4px rgba(var(--color-primary-500-rgb,99,102,241),.1)}}
@keyframes tb-pop{0%{transform:scale(.9);opacity:0}100%{transform:scale(1);opacity:1}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ORGS: OrgBilling[] = [
  { id: "1", name: "Vertikals Inc.", avatar: "VI", plan: "Business", pricePerSeat: 24, seats: 15, usedSeats: 12, nextBilling: "May 1, 2026" },
  { id: "2", name: "Acme Studios", avatar: "AS", plan: "Pro", pricePerSeat: 12, seats: 40, usedSeats: 34, nextBilling: "May 15, 2026" },
  { id: "3", name: "Northwind Labs", avatar: "NL", plan: "Starter", pricePerSeat: 8, seats: 10, usedSeats: 8, nextBilling: "Apr 20, 2026" },
];

const INVOICES: Invoice[] = [
  { id: "INV-2026-004", date: "Apr 1, 2026", amount: "$360.00", status: "pending" },
  { id: "INV-2026-003", date: "Mar 1, 2026", amount: "$360.00", status: "paid" },
  { id: "INV-2026-002", date: "Feb 1, 2026", amount: "$336.00", status: "paid" },
  { id: "INV-2026-001", date: "Jan 1, 2026", amount: "$312.00", status: "paid" },
  { id: "INV-2025-012", date: "Dec 1, 2025", amount: "$288.00", status: "paid" },
];

const COST_ALLOCATION: CostAllocation[] = [
  { department: "Engineering", seats: 6, cost: "$144", color: "bg-primary-500" },
  { department: "Design", seats: 3, cost: "$72", color: "bg-secondary-500" },
  { department: "Marketing", seats: 2, cost: "$48", color: "bg-tertiary-500" },
  { department: "Operations", seats: 1, cost: "$24", color: "bg-primary-300" },
];

const ALERTS: BillingAlert[] = [
  { id: "a1", type: "warning", message: "You are using 12 of 15 seats (80%). Consider adding more seats before your team grows." },
  { id: "a2", type: "info", message: "Your next invoice of $360.00 will be charged on May 1, 2026." },
];

const BILLING_CONTACT = {
  name: "Steve Alston",
  email: "billing@vertikals.io",
};

const PAYMENT_METHOD = {
  brand: "Visa",
  last4: "8291",
  expiry: "11/27",
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function statusBadge(status: Invoice["status"]) {
  const styles: Record<Invoice["status"], string> = {
    paid: "bg-primary-500/15 text-primary-600 dark:text-primary-400",
    pending: "bg-secondary-500/15 text-secondary-600 dark:text-secondary-400",
    overdue: "bg-red-500/15 text-red-600 dark:text-red-400",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold", styles[status])}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function avatarColors(id: string) {
  const palette = [
    "from-primary-400 to-primary-600",
    "from-secondary-400 to-secondary-600",
    "from-tertiary-400 to-tertiary-600",
  ];
  return palette[Number(id) % palette.length];
}

/* ------------------------------------------------------------------ */
/*  Section wrapper                                                    */
/* ------------------------------------------------------------------ */

function Section({
  title,
  icon,
  delay,
  testId,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  delay: number;
  testId?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-testid={testId}
      className="rounded-2xl border border-border bg-surface p-6"
      style={{ animation: `tb-fade-up .5s ${SPRING} ${delay}s both` }}
    >
      <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-text-primary">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TenantBilling() {
  const [selectedOrg, setSelectedOrg] = React.useState("1");
  const [seatAdj, setSeatAdj] = React.useState(0);

  const org = ORGS.find((o) => o.id === selectedOrg) ?? ORGS[0];
  const totalSeats = org.seats + seatAdj;
  const monthlyTotal = org.pricePerSeat * totalSeats;
  const seatUsage = Math.round((org.usedSeats / totalSeats) * 100);
  const totalAllocatedSeats = COST_ALLOCATION.reduce((sum, c) => sum + c.seats, 0);

  return (
    <div data-testid="tenant-billing" className="mx-auto max-w-4xl space-y-6 p-6">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div style={{ animation: `tb-fade-up .5s ${SPRING} both` }}>
        <h1 className="text-2xl font-bold text-text-primary">Organization Billing</h1>
        <p className="mt-1 text-sm text-text-muted">Manage billing, seats, and invoices per organization.</p>
      </div>

      {/* Org selector */}
      {ORGS.length > 1 && (
        <div
          className="flex items-center gap-3"
          style={{ animation: `tb-fade-up .5s ${SPRING} .05s both` }}
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Organization</span>
          <div className="relative">
            <select
              value={selectedOrg}
              onChange={(e) => { setSelectedOrg(e.target.value); setSeatAdj(0); }}
              className={cn(
                "appearance-none rounded-xl border border-border bg-surface/80 px-4 py-2.5 pr-10 text-sm font-semibold text-text-primary backdrop-blur-sm",
                "transition-colors focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              )}
              aria-label="Select organization"
            >
              {ORGS.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
            <CaretDown size={14} weight="bold" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
          </div>
        </div>
      )}

      {/* Billing alerts */}
      {ALERTS.length > 0 && (
        <div className="space-y-2" data-testid="tenant-billing-alerts" style={{ animation: `tb-fade-up .5s ${SPRING} .08s both` }}>
          {ALERTS.map((alert) => (
            <div
              key={alert.id}
              className={cn(
                "flex items-start gap-3 rounded-xl border px-4 py-3",
                alert.type === "warning"
                  ? "border-yellow-500/20 bg-yellow-500/5"
                  : "border-primary-500/20 bg-primary-500/5"
              )}
            >
              <Warning
                size={18}
                weight="duotone"
                className={cn(
                  "mt-0.5 shrink-0",
                  alert.type === "warning" ? "text-yellow-600 dark:text-yellow-400" : "text-primary-500"
                )}
              />
              <p className="text-sm text-text-primary">{alert.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Plan + Seats grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Current plan */}
        <Section title="Current Plan" icon={<Lightning size={20} weight="duotone" className="text-primary-500" />} delay={0.1} testId="tenant-billing-plan">
          <div className="flex items-center justify-between rounded-xl border border-primary-500/20 bg-primary-500/5 p-4" style={{ animation: `tb-pulse-glow 3s ease-in-out infinite` }}>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-text-primary">{org.plan}</span>
                <Crown size={18} weight="fill" className="text-primary-500" />
              </div>
              <p className="mt-1 text-sm text-text-muted">
                ${org.pricePerSeat}/seat &times; {totalSeats} seats
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">${monthlyTotal}</p>
              <p className="text-xs text-text-muted">/month</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-text-muted">Next billing</span>
            <span className="font-medium text-text-primary">{org.nextBilling}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-text-muted">Seat usage</span>
            <span className="font-medium text-text-primary">{org.usedSeats} / {totalSeats} occupied</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-hover">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-700",
                seatUsage > 85 ? "bg-yellow-500" : "bg-primary-500"
              )}
              style={{ width: `${seatUsage}%`, animation: `tb-fill .8s ${SPRING} .3s both`, ["--fill" as string]: `${seatUsage}%` }}
            />
          </div>
        </Section>

        {/* Seat management */}
        <Section title="Manage Seats" icon={<Users size={20} weight="duotone" className="text-secondary-500" />} delay={0.15} testId="tenant-billing-seats">
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface-hover p-4">
              <div>
                <p className="text-sm font-semibold text-text-primary">Current Seats</p>
                <p className="text-xs text-text-muted">{org.usedSeats} in use</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSeatAdj((p) => Math.max(p - 1, -(org.seats - org.usedSeats)))}
                  disabled={totalSeats <= org.usedSeats}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg border border-border transition-all",
                    "hover:border-primary-500/40 hover:bg-primary-500/8 active:scale-[0.98]",
                    "disabled:opacity-40 disabled:cursor-not-allowed"
                  )}
                  aria-label="Remove seat"
                >
                  <Minus size={14} weight="bold" className="text-text-primary" />
                </button>
                <span className="min-w-[3rem] text-center text-xl font-bold text-text-primary">{totalSeats}</span>
                <button
                  type="button"
                  onClick={() => setSeatAdj((p) => p + 1)}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg border border-border transition-all",
                    "hover:border-primary-500/40 hover:bg-primary-500/8 active:scale-[0.98]"
                  )}
                  aria-label="Add seat"
                >
                  <Plus size={14} weight="bold" className="text-text-primary" />
                </button>
              </div>
            </div>

            {seatAdj !== 0 && (
              <div
                className="rounded-xl border border-primary-500/20 bg-primary-500/5 p-4"
                style={{ animation: `tb-pop .3s ${SPRING} forwards` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ArrowUp size={14} weight="bold" className={cn(seatAdj > 0 ? "text-primary-500" : "text-red-500 rotate-180")} />
                    <span className="text-sm font-medium text-text-primary">
                      {Math.abs(seatAdj)} seat{Math.abs(seatAdj) !== 1 ? "s" : ""} {seatAdj > 0 ? "added" : "removed"}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
                    {seatAdj > 0 ? "+" : "-"}${Math.abs(seatAdj * org.pricePerSeat)}/mo
                  </span>
                </div>
                <button
                  type="button"
                  className={cn(
                    "mt-3 w-full rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white",
                    "transition-all hover:bg-primary-600 active:scale-[0.98]",
                    "shadow-md shadow-primary-500/20"
                  )}
                >
                  Confirm Changes
                </button>
              </div>
            )}
          </div>
        </Section>
      </div>

      {/* Billing contact + Payment method */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Billing contact */}
        <Section title="Billing Contact" icon={<PencilSimple size={20} weight="duotone" className="text-tertiary-500" />} delay={0.2} testId="tenant-billing-contact">
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-muted">Name</label>
              <input
                type="text"
                defaultValue={BILLING_CONTACT.name}
                className={cn(
                  "w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary",
                  "transition-colors focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                )}
                aria-label="Billing contact name"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-muted">Email</label>
              <input
                type="email"
                defaultValue={BILLING_CONTACT.email}
                className={cn(
                  "w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary",
                  "transition-colors focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                )}
                aria-label="Billing contact email"
              />
            </div>
          </div>
        </Section>

        {/* Payment method */}
        <Section title="Payment Method" icon={<CreditCard size={20} weight="duotone" className="text-primary-500" />} delay={0.25} testId="tenant-billing-payment">
          <div className="rounded-xl border border-border bg-surface-hover p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-14 items-center justify-center rounded-lg border border-border bg-surface text-xs font-bold text-text-primary shadow-sm">
                {PAYMENT_METHOD.brand}
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; {PAYMENT_METHOD.last4}
                </p>
                <p className="text-xs text-text-muted">Expires {PAYMENT_METHOD.expiry}</p>
              </div>
            </div>
          </div>
          <button
            type="button"
            className={cn(
              "mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary",
              "transition-all hover:border-primary-500/40 hover:bg-surface-hover active:scale-[0.98]",
              "focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            )}
          >
            <PencilSimple size={16} weight="bold" />
            Update Payment Method
          </button>
        </Section>
      </div>

      {/* Invoice history */}
      <Section title="Invoice History" icon={<Receipt size={20} weight="duotone" className="text-secondary-500" />} delay={0.3} testId="tenant-billing-invoices">
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-hover">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Invoice</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-text-muted" />
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv, idx) => (
                <tr
                  key={inv.id}
                  className="border-b border-border last:border-b-0 transition-colors hover:bg-primary-500/4 dark:hover:bg-primary-500/6"
                  style={{ animation: `tb-fade-up .4s ${SPRING} ${0.35 + idx * 0.04}s both` }}
                >
                  <td className="px-4 py-3 font-medium text-text-primary">{inv.id}</td>
                  <td className="px-4 py-3 text-text-muted">{inv.date}</td>
                  <td className="px-4 py-3 font-semibold text-text-primary">{inv.amount}</td>
                  <td className="px-4 py-3">{statusBadge(inv.status)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-primary-500/10 hover:text-primary-500"
                      aria-label={`Download ${inv.id}`}
                    >
                      <Download size={16} weight="bold" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Cost allocation */}
      <Section title="Cost Allocation" icon={<ChartPie size={20} weight="duotone" className="text-tertiary-500" />} delay={0.35} testId="tenant-billing-allocation">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Pie chart (CSS) */}
          <div className="flex items-center justify-center lg:col-span-2">
            <div className="relative h-40 w-40">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                {(() => {
                  let offset = 0;
                  const strokeColors = ["text-primary-500", "text-secondary-500", "text-tertiary-500", "text-primary-300"];
                  return COST_ALLOCATION.map((dept, idx) => {
                    const pct = (dept.seats / totalAllocatedSeats) * 100;
                    const dashArray = `${pct * 2.51327} ${251.327 - pct * 2.51327}`;
                    const dashOffset = -(offset * 2.51327);
                    offset += pct;
                    return (
                      <circle
                        key={dept.department}
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        strokeWidth="16"
                        className={cn("stroke-current", strokeColors[idx])}
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        style={{ animation: `tb-fade-up .6s ${SPRING} ${0.4 + idx * 0.08}s both` }}
                      />
                    );
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-lg font-bold text-text-primary">{totalAllocatedSeats}</p>
                <p className="text-[10px] text-text-muted">seats</p>
              </div>
            </div>
          </div>

          {/* Breakdown list */}
          <div className="space-y-3 lg:col-span-3">
            {COST_ALLOCATION.map((dept, idx) => (
              <div
                key={dept.department}
                className="flex items-center justify-between rounded-xl border border-border bg-surface-hover px-4 py-3"
                style={{ animation: `tb-fade-up .4s ${SPRING} ${0.4 + idx * 0.06}s both` }}
              >
                <div className="flex items-center gap-3">
                  <div className={cn("h-3 w-3 rounded-full", dept.color)} />
                  <div>
                    <p className="text-sm font-medium text-text-primary">{dept.department}</p>
                    <p className="text-[11px] text-text-muted">{dept.seats} seats</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-text-primary">{dept.cost}/mo</span>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}
