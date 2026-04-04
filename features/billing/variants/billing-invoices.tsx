"use client";

import * as React from "react";
import {
  Receipt,
  Download,
  CaretDown,
  CaretUp,
  Export,
  FunnelSimple,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type InvoiceStatus = "paid" | "pending" | "failed" | "refunded";

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: string;
  total: string;
}

interface Invoice {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  amount: string;
  amountRaw: number;
  status: InvoiceStatus;
  lineItems: LineItem[];
  subtotal: string;
  tax: string;
  total: string;
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes fade-up{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slide-down{0%{opacity:0;max-height:0}100%{opacity:1;max-height:400px}}
@keyframes glow-pulse{0%,100%{opacity:.4}50%{opacity:.7}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const INVOICES: Invoice[] = [
  {
    id: "inv-1", number: "INV-2026-006", date: "Apr 1, 2026", dueDate: "Apr 15, 2026",
    amount: "$29.00", amountRaw: 29, status: "pending",
    lineItems: [{ description: "Pro Plan — Monthly", quantity: 1, unitPrice: "$29.00", total: "$29.00" }],
    subtotal: "$29.00", tax: "$0.00", total: "$29.00",
  },
  {
    id: "inv-2", number: "INV-2026-005", date: "Mar 1, 2026", dueDate: "Mar 15, 2026",
    amount: "$52.00", amountRaw: 52, status: "paid",
    lineItems: [
      { description: "Pro Plan — Monthly", quantity: 1, unitPrice: "$29.00", total: "$29.00" },
      { description: "Additional Storage (10 GB)", quantity: 1, unitPrice: "$10.00", total: "$10.00" },
      { description: "API Overage (1,200 calls)", quantity: 1, unitPrice: "$12.00", total: "$12.00" },
    ],
    subtotal: "$51.00", tax: "$1.00", total: "$52.00",
  },
  {
    id: "inv-3", number: "INV-2026-004", date: "Feb 1, 2026", dueDate: "Feb 15, 2026",
    amount: "$29.00", amountRaw: 29, status: "paid",
    lineItems: [{ description: "Pro Plan — Monthly", quantity: 1, unitPrice: "$29.00", total: "$29.00" }],
    subtotal: "$29.00", tax: "$0.00", total: "$29.00",
  },
  {
    id: "inv-4", number: "INV-2025-012", date: "Dec 1, 2025", dueDate: "Dec 15, 2025",
    amount: "$23.00", amountRaw: 23, status: "refunded",
    lineItems: [{ description: "Pro Plan — Annual", quantity: 1, unitPrice: "$23.00", total: "$23.00" }],
    subtotal: "$23.00", tax: "$0.00", total: "$23.00",
  },
  {
    id: "inv-5", number: "INV-2025-011", date: "Nov 1, 2025", dueDate: "Nov 15, 2025",
    amount: "$23.00", amountRaw: 23, status: "failed",
    lineItems: [{ description: "Pro Plan — Annual", quantity: 1, unitPrice: "$23.00", total: "$23.00" }],
    subtotal: "$23.00", tax: "$0.00", total: "$23.00",
  },
];

const FILTER_OPTIONS: Array<{ label: string; value: InvoiceStatus | "all" }> = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function statusColor(status: InvoiceStatus) {
  switch (status) {
    case "paid":
      return "bg-primary-500/15 text-primary-500";
    case "pending":
      return "bg-tertiary-500/15 text-tertiary-500";
    case "failed":
      return "bg-error/10 text-error";
    case "refunded":
      return "bg-secondary-500/15 text-secondary-500";
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Billing Invoices
 *
 * Invoice-focused accounting view with filterable table, expandable
 * line-item details, date range selection, and bulk export actions.
 * Uses Tailwind semantic tokens -- no hardcoded colors.
 *
 * Required wiring:
 * - design-system feature for color tokens and glass utilities
 */
export default function BillingInvoices() {
  const [statusFilter, setStatusFilter] = React.useState<InvoiceStatus | "all">("all");
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [dateRange, setDateRange] = React.useState<"all" | "3m" | "6m" | "1y">("all");

  const filtered = React.useMemo(() => {
    let list = INVOICES;
    if (statusFilter !== "all") {
      list = list.filter((inv) => inv.status === statusFilter);
    }
    if (dateRange !== "all") {
      const now = new Date();
      const months = dateRange === "3m" ? 3 : dateRange === "6m" ? 6 : 12;
      const cutoff = new Date(now.getFullYear(), now.getMonth() - months, 1);
      list = list.filter((inv) => new Date(inv.date) >= cutoff);
    }
    return list;
  }, [statusFilter, dateRange]);

  const balance = filtered.reduce((sum, inv) => {
    if (inv.status === "pending") return sum + inv.amountRaw;
    return sum;
  }, 0);

  const totalPaid = filtered.reduce((sum, inv) => {
    if (inv.status === "paid") return sum + inv.amountRaw;
    return sum;
  }, 0);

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
          className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-tertiary-500/8 blur-3xl"
          style={{ animation: "glow-pulse 8s ease-in-out infinite 2s" }}
        />
      </div>

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <div
          className="mb-10"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) both" }}
        >
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Invoices
          </h1>
          <p className="mt-2 text-text-secondary">
            View, filter, and download your billing history.
          </p>
        </div>

        {/* Balance cards */}
        <div
          data-testid="billing-balance-card"
          className="mb-8 grid gap-4 sm:grid-cols-3"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .1s both" }}
        >
          <div className="rounded-2xl border border-tertiary-500/20 bg-surface p-5">
            <p className="text-sm font-medium text-text-secondary">Outstanding</p>
            <p className="mt-1 text-2xl font-bold text-tertiary-500">
              ${balance.toFixed(2)}
            </p>
          </div>
          <div className="rounded-2xl border border-primary-500/20 bg-surface p-5">
            <p className="text-sm font-medium text-text-secondary">Total Paid</p>
            <p className="mt-1 text-2xl font-bold text-primary-500">
              ${totalPaid.toFixed(2)}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-sm font-medium text-text-secondary">Invoices</p>
            <p className="mt-1 text-2xl font-bold text-text-primary">
              {filtered.length}
            </p>
          </div>
        </div>

        {/* Filters + actions */}
        <div
          className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .2s both" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            {/* Status filter */}
            <div data-testid="billing-status-filter" className="flex items-center gap-1">
              <FunnelSimple size={16} className="text-text-muted" />
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatusFilter(opt.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    statusFilter === opt.value
                      ? "bg-primary-500/15 text-primary-500"
                      : "text-text-muted hover:bg-surface-hover hover:text-text-secondary"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Date range */}
            <div data-testid="billing-date-filter" className="flex items-center gap-1 border-l border-border pl-3">
              {(["all", "3m", "6m", "1y"] as const).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setDateRange(range)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    dateRange === range
                      ? "bg-secondary-500/15 text-secondary-500"
                      : "text-text-muted hover:bg-surface-hover hover:text-text-secondary"
                  }`}
                >
                  {range === "all" ? "All Time" : range === "3m" ? "3 Months" : range === "6m" ? "6 Months" : "1 Year"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              data-testid="billing-download-all-btn"
              type="button"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-all hover:border-primary-500/40 hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              <Download size={16} weight="bold" />
              Download All
            </button>
            <button
              data-testid="billing-export-btn"
              type="button"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-500 px-4 py-2 text-sm font-semibold text-surface shadow-lg shadow-primary-500/25 transition-all hover:shadow-xl hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            >
              <Export size={16} weight="bold" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Invoice table */}
        <div
          data-testid="billing-invoices-table"
          className="overflow-hidden rounded-2xl border border-border bg-surface"
          style={{ animation: "fade-up .6s cubic-bezier(.16,1,.3,1) .3s both" }}
        >
          {/* Table header */}
          <div className="hidden border-b border-border bg-surface-hover px-6 py-3 sm:grid sm:grid-cols-12 sm:gap-4">
            <span className="col-span-3 text-xs font-semibold uppercase tracking-wider text-text-muted">Invoice</span>
            <span className="col-span-2 text-xs font-semibold uppercase tracking-wider text-text-muted">Date</span>
            <span className="col-span-2 text-xs font-semibold uppercase tracking-wider text-text-muted">Due Date</span>
            <span className="col-span-2 text-xs font-semibold uppercase tracking-wider text-text-muted text-right">Amount</span>
            <span className="col-span-2 text-xs font-semibold uppercase tracking-wider text-text-muted">Status</span>
            <span className="col-span-1" />
          </div>

          {/* Rows */}
          {filtered.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-text-muted">
              No invoices match the selected filters.
            </div>
          )}
          {filtered.map((inv) => {
            const isExpanded = expandedId === inv.id;
            return (
              <div key={inv.id} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : inv.id)}
                  className="grid w-full grid-cols-2 items-center gap-2 px-4 py-4 text-left transition-colors hover:bg-surface-hover sm:grid-cols-12 sm:gap-4 sm:px-6"
                >
                  <div className="col-span-2 flex items-center gap-2 sm:col-span-3">
                    <Receipt size={16} weight="duotone" className="shrink-0 text-text-muted" />
                    <span className="text-sm font-medium text-text-primary">{inv.number}</span>
                  </div>
                  <span className="hidden text-sm text-text-secondary sm:col-span-2 sm:block">{inv.date}</span>
                  <span className="hidden text-sm text-text-secondary sm:col-span-2 sm:block">{inv.dueDate}</span>
                  <span className="text-right text-sm font-semibold text-text-primary sm:col-span-2">{inv.amount}</span>
                  <div className="sm:col-span-2">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(inv.status)}`}>
                      {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                    </span>
                  </div>
                  <div className="hidden justify-end sm:col-span-1 sm:flex">
                    {isExpanded ? (
                      <CaretUp size={16} className="text-text-muted" />
                    ) : (
                      <CaretDown size={16} className="text-text-muted" />
                    )}
                  </div>
                </button>

                {/* Expanded line items */}
                {isExpanded && (
                  <div
                    className="border-t border-border/50 bg-surface-hover px-6 py-4"
                    style={{ animation: "slide-down .3s cubic-bezier(.16,1,.3,1) both" }}
                  >
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs font-semibold uppercase tracking-wider text-text-muted">
                          <th className="pb-2">Description</th>
                          <th className="pb-2 text-center">Qty</th>
                          <th className="pb-2 text-right">Unit Price</th>
                          <th className="pb-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inv.lineItems.map((li, idx) => (
                          <tr key={idx} className="border-t border-border/30">
                            <td className="py-2 text-text-secondary">{li.description}</td>
                            <td className="py-2 text-center text-text-muted">{li.quantity}</td>
                            <td className="py-2 text-right text-text-muted">{li.unitPrice}</td>
                            <td className="py-2 text-right font-medium text-text-primary">{li.total}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="border-t border-border/50">
                        <tr>
                          <td colSpan={3} className="pt-2 text-right text-text-muted">Subtotal</td>
                          <td className="pt-2 text-right text-text-secondary">{inv.subtotal}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="py-1 text-right text-text-muted">Tax</td>
                          <td className="py-1 text-right text-text-secondary">{inv.tax}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="pt-1 text-right font-semibold text-text-primary">Total</td>
                          <td className="pt-1 text-right font-bold text-text-primary">{inv.total}</td>
                        </tr>
                      </tfoot>
                    </table>
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary-500 transition-colors hover:bg-primary-500/10"
                      >
                        <Download size={14} weight="bold" />
                        Download PDF
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
