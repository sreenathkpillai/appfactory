"use client";

import * as React from "react";
import {
  PaperPlaneTilt,
  DownloadSimple,
  Printer,
  CheckCircle,
  Clock,
  Receipt,
  Buildings,
  MapPin,
  CreditCard,
  NotePencil,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type PaymentStatus = "paid" | "pending" | "overdue";

interface LineItem {
  item: string;
  description: string;
  qty: number;
  rate: number;
}

interface InvoiceData {
  number: string;
  issuedDate: string;
  dueDate: string;
  status: PaymentStatus;
  paymentMethod: string;
  billTo: { name: string; company: string; address: string; city: string; email: string };
  shipTo: { name: string; company: string; address: string; city: string };
  lineItems: LineItem[];
  taxRate: number;
  discount: number;
  notes: string;
  terms: string;
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes fade-up{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes glow-pulse{0%,100%{opacity:.35}50%{opacity:.65}}
@keyframes check-pop{0%{transform:scale(0)}60%{transform:scale(1.15)}100%{transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const INVOICE: InvoiceData = {
  number: "INV-2026-0047",
  issuedDate: "2026-03-01",
  dueDate: "2026-03-31",
  status: "paid",
  paymentMethod: "Visa ending 4242",
  billTo: {
    name: "Jordan Rivera",
    company: "Acme Corp",
    address: "742 Innovation Blvd, Suite 300",
    city: "San Francisco, CA 94102",
    email: "billing@acmecorp.com",
  },
  shipTo: {
    name: "Acme Corp — HQ",
    company: "Acme Corp",
    address: "742 Innovation Blvd",
    city: "San Francisco, CA 94102",
  },
  lineItems: [
    { item: "Web Development", description: "Frontend implementation — React dashboard", qty: 40, rate: 95 },
    { item: "API Integration", description: "REST API endpoints and data layer", qty: 20, rate: 125 },
    { item: "Design Review", description: "UI/UX audit and accessibility pass", qty: 8, rate: 85 },
    { item: "QA Testing", description: "Cross-browser testing and bug fixes", qty: 12, rate: 75 },
    { item: "Documentation", description: "Technical docs and deployment guide", qty: 5, rate: 65 },
  ],
  taxRate: 8.875,
  discount: 250,
  notes: "Thank you for your business. Payment was received on March 15, 2026.",
  terms: "Net 30 — Late payments may incur a 1.5% monthly interest charge.",
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

const STATUS_MAP: Record<PaymentStatus, { label: string; bg: string; text: string; icon: React.ReactNode }> = {
  paid: {
    label: "Paid",
    bg: "bg-success-500/12 dark:bg-success-500/20",
    text: "text-success-600 dark:text-success-400",
    icon: <CheckCircle size={16} weight="duotone" />,
  },
  pending: {
    label: "Pending",
    bg: "bg-warning-500/12 dark:bg-warning-500/20",
    text: "text-warning-600 dark:text-warning-400",
    icon: <Clock size={16} weight="duotone" />,
  },
  overdue: {
    label: "Overdue",
    bg: "bg-error-500/12 dark:bg-error-500/20",
    text: "text-error-600 dark:text-error-400",
    icon: <Clock size={16} weight="duotone" />,
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Invoice Detail
 *
 * Professional invoice preview with printable paper-like styling,
 * full line-item breakdown, tax/discount totals, and action bar.
 */
export default function InvoiceDetail() {
  const subtotal = INVOICE.lineItems.reduce((s, li) => s + li.qty * li.rate, 0);
  const tax = subtotal * (INVOICE.taxRate / 100);
  const total = subtotal + tax - INVOICE.discount;
  const sc = STATUS_MAP[INVOICE.status];

  return (
    <div data-testid="invoice-detail-page" className="relative min-h-screen overflow-hidden bg-surface px-4 py-10 sm:px-6 lg:px-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric bg */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-48 right-0 h-[500px] w-[500px] rounded-full bg-primary-500/6 blur-3xl dark:bg-primary-500/4" style={{ animation: "glow-pulse 8s ease-in-out infinite" }} />
        <div className="absolute bottom-0 -left-32 h-[400px] w-[400px] rounded-full bg-secondary-500/6 blur-3xl dark:bg-secondary-500/4" style={{ animation: "glow-pulse 10s ease-in-out infinite 2s" }} />
      </div>

      <div className="relative mx-auto max-w-4xl">
        {/* Action bar */}
        <div
          data-testid="invoice-action-bar"
          className="mb-6 flex flex-wrap items-center justify-between gap-4"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) both" }}
        >
          <div className="flex items-center gap-3">
            <Receipt size={24} weight="duotone" className="text-primary-500" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">Invoice {INVOICE.number}</h1>
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", sc.bg, sc.text)}>
              {sc.icon} {sc.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {INVOICE.status !== "paid" && (
              <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-success-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-success-500/25 transition-all hover:brightness-110 active:scale-[0.98]">
                <CheckCircle size={16} weight="bold" />
                Mark as Paid
              </button>
            )}
            <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-surface shadow-lg shadow-primary-500/25 transition-all hover:brightness-110 active:scale-[0.98]">
              <PaperPlaneTilt size={16} weight="bold" />
              Send
            </button>
            <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-all hover:border-primary-500/30 hover:bg-surface-hover active:scale-[0.98]">
              <DownloadSimple size={16} weight="bold" />
              PDF
            </button>
            <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-all hover:border-primary-500/30 hover:bg-surface-hover active:scale-[0.98]">
              <Printer size={16} weight="bold" />
              Print
            </button>
          </div>
        </div>

        {/* Invoice paper */}
        <div
          className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xl shadow-primary-900/4 dark:shadow-primary-900/10"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) .1s both" }}
        >
          {/* Header band */}
          <div data-testid="invoice-header" className="border-b border-border bg-surface-hover/40 px-6 py-8 sm:px-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-primary-500">
                  <Buildings size={24} weight="duotone" />
                </div>
                <p className="text-lg font-bold text-text-primary">Your Company</p>
                <p className="text-sm text-text-secondary">123 Business Ave, Suite 100</p>
                <p className="text-sm text-text-secondary">New York, NY 10001</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Invoice</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-text-primary">{INVOICE.number}</p>
                <div className="mt-3 space-y-1 text-sm text-text-secondary">
                  <p>Issued: <span className="font-medium text-text-primary">{fmtDate(INVOICE.issuedDate)}</span></p>
                  <p>Due: <span className="font-medium text-text-primary">{fmtDate(INVOICE.dueDate)}</span></p>
                </div>
              </div>
            </div>
          </div>

          {/* Bill To / Ship To */}
          <div data-testid="invoice-addresses" className="grid gap-6 border-b border-border px-6 py-6 sm:grid-cols-2 sm:px-10">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">Bill To</p>
              <p className="font-semibold text-text-primary">{INVOICE.billTo.name}</p>
              <p className="text-sm text-text-secondary">{INVOICE.billTo.company}</p>
              <p className="text-sm text-text-secondary">{INVOICE.billTo.address}</p>
              <p className="text-sm text-text-secondary">{INVOICE.billTo.city}</p>
              <p className="mt-1 text-sm text-primary-500">{INVOICE.billTo.email}</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">Ship To</p>
              <p className="font-semibold text-text-primary">{INVOICE.shipTo.name}</p>
              <p className="text-sm text-text-secondary">{INVOICE.shipTo.company}</p>
              <p className="text-sm text-text-secondary">{INVOICE.shipTo.address}</p>
              <p className="text-sm text-text-secondary">{INVOICE.shipTo.city}</p>
            </div>
          </div>

          {/* Line items table */}
          <div data-testid="invoice-line-items" className="px-6 py-6 sm:px-10">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-left font-semibold text-text-secondary">Item</th>
                  <th className="hidden pb-3 text-left font-semibold text-text-secondary sm:table-cell">Description</th>
                  <th className="pb-3 text-right font-semibold text-text-secondary">Qty</th>
                  <th className="pb-3 text-right font-semibold text-text-secondary">Rate</th>
                  <th className="pb-3 text-right font-semibold text-text-secondary">Amount</th>
                </tr>
              </thead>
              <tbody>
                {INVOICE.lineItems.map((li, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-border/50 transition-colors hover:bg-surface-hover/30"
                    style={{ animation: `fade-up .4s cubic-bezier(.16,1,.3,1) ${0.15 + idx * 0.04}s both` }}
                  >
                    <td className="py-3.5 font-medium text-text-primary">{li.item}</td>
                    <td className="hidden py-3.5 text-text-secondary sm:table-cell">{li.description}</td>
                    <td className="py-3.5 text-right font-mono tabular-nums text-text-primary">{li.qty}</td>
                    <td className="py-3.5 text-right font-mono tabular-nums text-text-primary">{fmt(li.rate)}</td>
                    <td className="py-3.5 text-right font-mono font-semibold tabular-nums text-text-primary">{fmt(li.qty * li.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div data-testid="invoice-totals" className="border-t border-border px-6 py-6 sm:px-10">
            <div className="ml-auto max-w-xs space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Subtotal</span>
                <span className="font-mono font-medium tabular-nums text-text-primary">{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Tax ({INVOICE.taxRate}%)</span>
                <span className="font-mono font-medium tabular-nums text-text-primary">{fmt(tax)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Discount</span>
                <span className="font-mono font-medium tabular-nums text-success-600 dark:text-success-400">-{fmt(INVOICE.discount)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3">
                <span className="text-base font-bold text-text-primary">Total</span>
                <span className="font-mono text-xl font-bold tabular-nums text-text-primary">{fmt(total)}</span>
              </div>
            </div>
          </div>

          {/* Payment info */}
          <div data-testid="invoice-status-badge" className="border-t border-border px-6 py-5 sm:px-10">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <CreditCard size={18} weight="duotone" className="text-text-muted" />
                <span className="text-sm text-text-secondary">Payment: <span className="font-medium text-text-primary">{INVOICE.paymentMethod}</span></span>
              </div>
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", sc.bg, sc.text)}>
                {sc.icon} {sc.label}
              </span>
            </div>
          </div>

          {/* Notes & Terms */}
          <div className="border-t border-border bg-surface-hover/30 px-6 py-6 sm:px-10">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
                  <NotePencil size={14} weight="duotone" />
                  Notes
                </div>
                <p className="text-sm leading-relaxed text-text-secondary">{INVOICE.notes}</p>
              </div>
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
                  <MapPin size={14} weight="duotone" />
                  Terms
                </div>
                <p className="text-sm leading-relaxed text-text-secondary">{INVOICE.terms}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
