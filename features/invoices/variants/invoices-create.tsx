"use client";

import * as React from "react";
import {
  Plus,
  Trash,
  Eye,
  PaperPlaneTilt,
  FloppyDisk,
  MagnifyingGlass,
  CaretDown,
  Receipt,
  Percent,
  CurrencyDollar,
  Buildings,
  CalendarBlank,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface LineItem {
  id: string;
  item: string;
  description: string;
  qty: number;
  rate: number;
}

interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
}

type DiscountType = "percent" | "fixed";

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes fade-up{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fade-in{0%{opacity:0}100%{opacity:1}}
@keyframes glow-pulse{0%,100%{opacity:.35}50%{opacity:.65}}
@keyframes row-in{0%{opacity:0;transform:translateX(-8px)}100%{opacity:1;transform:translateX(0)}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const CLIENTS: Client[] = [
  { id: "1", name: "Jordan Rivera", company: "Acme Corp", email: "billing@acmecorp.com" },
  { id: "2", name: "Casey Morgan", company: "Globex Inc", email: "accounts@globex.io" },
  { id: "3", name: "Taylor Chen", company: "Initech LLC", email: "finance@initech.co" },
  { id: "4", name: "Alex Kim", company: "Wayne Enterprises", email: "ap@wayne.com" },
  { id: "5", name: "Sam Patel", company: "Stark Industries", email: "invoices@stark.dev" },
];

let lineCounter = 0;
function makeLineItem(): LineItem {
  lineCounter += 1;
  return { id: `li-${lineCounter}`, item: "", description: "", qty: 1, rate: 0 };
}

function generateInvoiceNumber() {
  const now = new Date();
  const seq = String(Math.floor(Math.random() * 900) + 100);
  return `INV-${now.getFullYear()}-${seq}`;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function thirtyDaysStr() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split("T")[0];
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

/**
 * Invoice Create
 *
 * Full invoice creation form with dynamic line items, live totals,
 * client selector, tax/discount, and preview toggle.
 */
export default function InvoiceCreate() {
  const [invoiceNumber] = React.useState(generateInvoiceNumber);
  const [clientSearch, setClientSearch] = React.useState("");
  const [selectedClient, setSelectedClient] = React.useState<Client | null>(null);
  const [showClientDropdown, setShowClientDropdown] = React.useState(false);
  const [issueDate, setIssueDate] = React.useState(todayStr);
  const [dueDate, setDueDate] = React.useState(thirtyDaysStr);
  const [lineItems, setLineItems] = React.useState<LineItem[]>(() => [makeLineItem()]);
  const [taxRate, setTaxRate] = React.useState(8.875);
  const [discountType, setDiscountType] = React.useState<DiscountType>("fixed");
  const [discountValue, setDiscountValue] = React.useState(0);
  const [notes, setNotes] = React.useState("");
  const [preview, setPreview] = React.useState(false);

  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowClientDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filteredClients = CLIENTS.filter(
    (c) =>
      c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
      c.company.toLowerCase().includes(clientSearch.toLowerCase())
  );

  /* Line item operations */
  function updateLine(id: string, field: keyof LineItem, value: string | number) {
    setLineItems((prev) => prev.map((li) => (li.id === id ? { ...li, [field]: value } : li)));
  }

  function addLine() {
    setLineItems((prev) => [...prev, makeLineItem()]);
  }

  function removeLine(id: string) {
    setLineItems((prev) => (prev.length <= 1 ? prev : prev.filter((li) => li.id !== id)));
  }

  /* Calculations */
  const subtotal = lineItems.reduce((s, li) => s + li.qty * li.rate, 0);
  const tax = subtotal * (taxRate / 100);
  const discount = discountType === "percent" ? subtotal * (discountValue / 100) : discountValue;
  const total = Math.max(0, subtotal + tax - discount);

  /* Shared input classes */
  const inputCls = "w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-primary-500/40 focus:outline-none focus:ring-2 focus:ring-primary-500/20";
  const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-muted";

  /* ---- Preview Mode ---- */
  if (preview) {
    return (
      <div data-testid="invoice-create-page" className="relative min-h-screen overflow-hidden bg-surface px-4 py-10 sm:px-6 lg:px-8">
        <style dangerouslySetInnerHTML={{ __html: KF }} />
        <div className="relative mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between" style={{ animation: "fade-up .4s cubic-bezier(.16,1,.3,1) both" }}>
            <h1 className="text-2xl font-bold text-text-primary">Invoice Preview</h1>
            <button
              data-testid="invoice-preview-toggle"
              type="button"
              onClick={() => setPreview(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-all hover:border-primary-500/30 hover:bg-surface-hover active:scale-[0.98]"
            >
              <Eye size={16} weight="duotone" />
              Back to Edit
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xl shadow-primary-900/4 dark:shadow-primary-900/10" style={{ animation: "fade-up .4s cubic-bezier(.16,1,.3,1) .08s both" }}>
            {/* Preview header */}
            <div className="border-b border-border bg-surface-hover/40 px-6 py-8 sm:px-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-500/10 text-primary-500">
                    <Buildings size={20} weight="duotone" />
                  </div>
                  <p className="text-lg font-bold text-text-primary">Your Company</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Invoice</p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums text-text-primary">{invoiceNumber}</p>
                  <p className="mt-2 text-sm text-text-secondary">Issued: {fmtDate(issueDate)}</p>
                  <p className="text-sm text-text-secondary">Due: {fmtDate(dueDate)}</p>
                </div>
              </div>
            </div>

            {/* Bill To */}
            {selectedClient && (
              <div className="border-b border-border px-6 py-5 sm:px-10">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted">Bill To</p>
                <p className="font-semibold text-text-primary">{selectedClient.name}</p>
                <p className="text-sm text-text-secondary">{selectedClient.company}</p>
                <p className="text-sm text-primary-500">{selectedClient.email}</p>
              </div>
            )}

            {/* Preview line items */}
            <div className="px-6 py-6 sm:px-10">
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
                  {lineItems.filter((li) => li.item.trim()).map((li, idx) => (
                    <tr key={li.id} className="border-b border-border/50" style={{ animation: `fade-up .3s cubic-bezier(.16,1,.3,1) ${idx * 0.04}s both` }}>
                      <td className="py-3 font-medium text-text-primary">{li.item}</td>
                      <td className="hidden py-3 text-text-secondary sm:table-cell">{li.description}</td>
                      <td className="py-3 text-right font-mono tabular-nums text-text-primary">{li.qty}</td>
                      <td className="py-3 text-right font-mono tabular-nums text-text-primary">{fmt(li.rate)}</td>
                      <td className="py-3 text-right font-mono font-semibold tabular-nums text-text-primary">{fmt(li.qty * li.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Preview totals */}
            <div className="border-t border-border px-6 py-6 sm:px-10">
              <div className="ml-auto max-w-xs space-y-2">
                <div className="flex justify-between text-sm"><span className="text-text-secondary">Subtotal</span><span className="font-mono font-medium tabular-nums text-text-primary">{fmt(subtotal)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-text-secondary">Tax ({taxRate}%)</span><span className="font-mono font-medium tabular-nums text-text-primary">{fmt(tax)}</span></div>
                {discount > 0 && <div className="flex justify-between text-sm"><span className="text-text-secondary">Discount</span><span className="font-mono font-medium tabular-nums text-success-600 dark:text-success-400">-{fmt(discount)}</span></div>}
                <div className="flex justify-between border-t border-border pt-3"><span className="text-base font-bold text-text-primary">Total</span><span className="font-mono text-xl font-bold tabular-nums text-text-primary">{fmt(total)}</span></div>
              </div>
            </div>

            {notes && (
              <div className="border-t border-border bg-surface-hover/30 px-6 py-5 sm:px-10">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-text-muted">Notes</p>
                <p className="text-sm text-text-secondary">{notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---- Edit Mode ---- */
  return (
    <div data-testid="invoice-create-page" className="relative min-h-screen overflow-hidden bg-surface px-4 py-10 sm:px-6 lg:px-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric bg */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[550px] w-[550px] rounded-full bg-primary-500/8 blur-3xl dark:bg-primary-500/5" style={{ animation: "glow-pulse 7s ease-in-out infinite" }} />
        <div className="absolute -bottom-40 -left-40 h-[450px] w-[450px] rounded-full bg-tertiary-500/8 blur-3xl dark:bg-tertiary-500/5" style={{ animation: "glow-pulse 9s ease-in-out infinite 3s" }} />
      </div>

      <div className="relative mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4" style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) both" }}>
          <div className="flex items-center gap-3">
            <Receipt size={24} weight="duotone" className="text-primary-500" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">New Invoice</h1>
            <span className="rounded-lg bg-primary-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary-500">{invoiceNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              data-testid="invoice-preview-toggle"
              type="button"
              onClick={() => setPreview(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-all hover:border-primary-500/30 hover:bg-surface-hover active:scale-[0.98]"
            >
              <Eye size={16} weight="duotone" />
              Preview
            </button>
            <button
              data-testid="invoice-save-draft"
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-all hover:border-primary-500/30 hover:bg-surface-hover active:scale-[0.98]"
            >
              <FloppyDisk size={16} weight="bold" />
              Save Draft
            </button>
            <button
              data-testid="invoice-send"
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-surface shadow-lg shadow-primary-500/25 transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <PaperPlaneTilt size={16} weight="bold" />
              Send Invoice
            </button>
          </div>
        </div>

        {/* Client + Dates row */}
        <div
          className="mb-6 grid gap-6 rounded-2xl border border-border bg-surface p-6 shadow-lg shadow-primary-900/3 dark:shadow-primary-900/8 sm:grid-cols-3"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) .08s both" }}
        >
          {/* Client selector */}
          <div data-testid="invoice-client-select" className="relative sm:col-span-1" ref={dropdownRef}>
            <label className={labelCls}>Client</label>
            <div className="relative">
              <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder="Search clients..."
                value={selectedClient ? `${selectedClient.name} — ${selectedClient.company}` : clientSearch}
                onChange={(e) => {
                  setClientSearch(e.target.value);
                  setSelectedClient(null);
                  setShowClientDropdown(true);
                }}
                onFocus={() => setShowClientDropdown(true)}
                className={cn(inputCls, "pl-9 pr-8")}
              />
              <CaretDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
            </div>
            {showClientDropdown && !selectedClient && (
              <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-border bg-surface shadow-xl shadow-primary-900/5 dark:shadow-primary-900/10">
                {filteredClients.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => { setSelectedClient(c); setShowClientDropdown(false); setClientSearch(""); }}
                    className="flex w-full items-start gap-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-surface-hover"
                  >
                    <div>
                      <p className="font-medium text-text-primary">{c.name}</p>
                      <p className="text-xs text-text-muted">{c.company}</p>
                    </div>
                  </button>
                ))}
                {filteredClients.length === 0 && <p className="px-3 py-4 text-center text-xs text-text-muted">No clients found.</p>}
              </div>
            )}
          </div>

          {/* Issue date */}
          <div>
            <label className={labelCls}>
              <CalendarBlank size={12} weight="bold" className="mr-1 inline" />
              Issue Date
            </label>
            <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={inputCls} />
          </div>

          {/* Due date */}
          <div>
            <label className={labelCls}>
              <CalendarBlank size={12} weight="bold" className="mr-1 inline" />
              Due Date
            </label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
          </div>
        </div>

        {/* Line items */}
        <div
          data-testid="invoice-line-items"
          className="mb-6 rounded-2xl border border-border bg-surface p-6 shadow-lg shadow-primary-900/3 dark:shadow-primary-900/8"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) .14s both" }}
        >
          <h2 className="mb-4 text-sm font-bold text-text-primary">Line Items</h2>

          {/* Column headers */}
          <div className="mb-2 hidden grid-cols-[2fr_2fr_80px_100px_100px_36px] gap-3 px-1 text-xs font-semibold uppercase tracking-wider text-text-muted sm:grid">
            <span>Item</span>
            <span>Description</span>
            <span className="text-right">Qty</span>
            <span className="text-right">Rate</span>
            <span className="text-right">Amount</span>
            <span />
          </div>

          <div className="space-y-3">
            {lineItems.map((li, idx) => (
              <div
                key={li.id}
                className="grid grid-cols-1 gap-3 rounded-xl border border-border/60 bg-surface-hover/20 p-3 sm:grid-cols-[2fr_2fr_80px_100px_100px_36px] sm:items-center sm:border-0 sm:bg-transparent sm:p-0"
                style={{ animation: `row-in .35s cubic-bezier(.16,1,.3,1) ${idx * 0.04}s both` }}
              >
                <input type="text" placeholder="Item name" value={li.item} onChange={(e) => updateLine(li.id, "item", e.target.value)} className={inputCls} />
                <input type="text" placeholder="Description" value={li.description} onChange={(e) => updateLine(li.id, "description", e.target.value)} className={inputCls} />
                <input type="number" min={1} placeholder="1" value={li.qty || ""} onChange={(e) => updateLine(li.id, "qty", Number(e.target.value))} className={cn(inputCls, "text-right font-mono tabular-nums")} />
                <input type="number" min={0} step={0.01} placeholder="0.00" value={li.rate || ""} onChange={(e) => updateLine(li.id, "rate", Number(e.target.value))} className={cn(inputCls, "text-right font-mono tabular-nums")} />
                <div className="flex items-center justify-end font-mono text-sm font-semibold tabular-nums text-text-primary">
                  {fmt(li.qty * li.rate)}
                </div>
                <button
                  type="button"
                  onClick={() => removeLine(li.id)}
                  disabled={lineItems.length <= 1}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-error-500/10 hover:text-error-500 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-text-muted"
                >
                  <Trash size={16} weight="bold" />
                </button>
              </div>
            ))}
          </div>

          <button
            data-testid="invoice-add-line"
            type="button"
            onClick={addLine}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:border-primary-500/40 hover:bg-primary-500/5 hover:text-primary-500 active:scale-[0.98]"
          >
            <Plus size={16} weight="bold" />
            Add Line Item
          </button>
        </div>

        {/* Tax, Discount, Notes row */}
        <div
          className="mb-6 grid gap-6 sm:grid-cols-2"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) .2s both" }}
        >
          {/* Tax + Discount */}
          <div className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-lg shadow-primary-900/3 dark:shadow-primary-900/8">
            <div data-testid="invoice-tax-input">
              <label className={labelCls}>Tax Rate (%)</label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  step={0.001}
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className={cn(inputCls, "pr-10 font-mono tabular-nums")}
                />
                <Percent size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
              </div>
            </div>
            <div>
              <label className={labelCls}>Discount</label>
              <div className="flex gap-2">
                <div data-testid="invoice-discount-toggle" className="flex rounded-lg border border-border">
                  <button
                    type="button"
                    onClick={() => setDiscountType("fixed")}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-l-lg px-3 py-2 text-xs font-medium transition-colors",
                      discountType === "fixed" ? "bg-primary-500/12 text-primary-600 dark:text-primary-400" : "text-text-muted hover:text-text-primary"
                    )}
                  >
                    <CurrencyDollar size={12} weight="bold" /> Fixed
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiscountType("percent")}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-r-lg px-3 py-2 text-xs font-medium transition-colors",
                      discountType === "percent" ? "bg-primary-500/12 text-primary-600 dark:text-primary-400" : "text-text-muted hover:text-text-primary"
                    )}
                  >
                    <Percent size={12} weight="bold" /> %
                  </button>
                </div>
                <input
                  type="number"
                  min={0}
                  step={discountType === "percent" ? 1 : 0.01}
                  value={discountValue || ""}
                  onChange={(e) => setDiscountValue(Number(e.target.value))}
                  className={cn(inputCls, "flex-1 font-mono tabular-nums")}
                  placeholder={discountType === "percent" ? "0" : "0.00"}
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-lg shadow-primary-900/3 dark:shadow-primary-900/8">
            <label className={labelCls}>Notes / Terms</label>
            <textarea
              rows={5}
              placeholder="Payment terms, thank you message, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={cn(inputCls, "resize-none")}
            />
          </div>
        </div>

        {/* Running totals */}
        <div
          data-testid="invoice-totals"
          className="rounded-2xl border border-border bg-surface p-6 shadow-lg shadow-primary-900/3 dark:shadow-primary-900/8"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) .26s both" }}
        >
          <div className="ml-auto max-w-xs space-y-2.5">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Subtotal</span>
              <span className="font-mono font-medium tabular-nums text-text-primary">{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Tax ({taxRate}%)</span>
              <span className="font-mono font-medium tabular-nums text-text-primary">{fmt(tax)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Discount {discountType === "percent" ? `(${discountValue}%)` : ""}</span>
                <span className="font-mono font-medium tabular-nums text-success-600 dark:text-success-400">-{fmt(discount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-3">
              <span className="text-base font-bold text-text-primary">Total</span>
              <span className="font-mono text-2xl font-bold tabular-nums text-text-primary">{fmt(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
