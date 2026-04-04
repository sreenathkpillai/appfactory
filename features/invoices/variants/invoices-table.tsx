"use client";

import * as React from "react";
import {
  Receipt,
  MagnifyingGlass,
  CaretUp,
  CaretDown,
  CheckSquare,
  Square,
  PaperPlaneTilt,
  CaretRight,
  CurrencyDollar,
  Funnel,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type InvoiceStatus = "paid" | "pending" | "overdue" | "draft";

interface LineItem {
  description: string;
  qty: number;
  rate: number;
}

interface Invoice {
  id: string;
  number: string;
  client: string;
  amount: number;
  status: InvoiceStatus;
  dueDate: string;
  issuedDate: string;
  lineItems: LineItem[];
}

type SortField = "dueDate" | "amount";
type SortDir = "asc" | "desc";

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const KF = `
@keyframes fade-up{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slide-down{0%{opacity:0;max-height:0}100%{opacity:1;max-height:200px}}
@keyframes glow-pulse{0%,100%{opacity:.35}50%{opacity:.65}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const INVOICES: Invoice[] = [
  { id: "1", number: "INV-2026-0047", client: "Acme Corp", amount: 4250.0, status: "paid", dueDate: "2026-03-15", issuedDate: "2026-02-28", lineItems: [{ description: "Web Development", qty: 40, rate: 95 }, { description: "Design Review", qty: 5, rate: 50 }] },
  { id: "2", number: "INV-2026-0048", client: "Globex Inc", amount: 1875.5, status: "pending", dueDate: "2026-04-10", issuedDate: "2026-03-20", lineItems: [{ description: "API Integration", qty: 15, rate: 125 }] },
  { id: "3", number: "INV-2026-0049", client: "Initech LLC", amount: 6320.0, status: "overdue", dueDate: "2026-03-01", issuedDate: "2026-02-15", lineItems: [{ description: "Platform Migration", qty: 60, rate: 105 }, { description: "QA Testing", qty: 2, rate: 10 }] },
  { id: "4", number: "INV-2026-0050", client: "Wayne Enterprises", amount: 12480.0, status: "paid", dueDate: "2026-03-20", issuedDate: "2026-03-05", lineItems: [{ description: "Security Audit", qty: 80, rate: 150 }, { description: "Report Generation", qty: 8, rate: 60 }] },
  { id: "5", number: "INV-2026-0051", client: "Stark Industries", amount: 3150.0, status: "draft", dueDate: "2026-04-15", issuedDate: "2026-04-01", lineItems: [{ description: "Consulting", qty: 30, rate: 105 }] },
  { id: "6", number: "INV-2026-0052", client: "Umbrella Corp", amount: 890.0, status: "pending", dueDate: "2026-04-12", issuedDate: "2026-03-28", lineItems: [{ description: "Maintenance", qty: 10, rate: 89 }] },
  { id: "7", number: "INV-2026-0053", client: "Acme Corp", amount: 2200.0, status: "overdue", dueDate: "2026-02-20", issuedDate: "2026-02-05", lineItems: [{ description: "Hosting Setup", qty: 20, rate: 110 }] },
  { id: "8", number: "INV-2026-0054", client: "Globex Inc", amount: 540.0, status: "draft", dueDate: "2026-04-20", issuedDate: "2026-04-04", lineItems: [{ description: "Logo Design", qty: 3, rate: 180 }] },
];

const STATUS_CONFIG: Record<InvoiceStatus, { label: string; bg: string; text: string }> = {
  paid: { label: "Paid", bg: "bg-success-500/12 dark:bg-success-500/20", text: "text-success-600 dark:text-success-400" },
  pending: { label: "Pending", bg: "bg-warning-500/12 dark:bg-warning-500/20", text: "text-warning-600 dark:text-warning-400" },
  overdue: { label: "Overdue", bg: "bg-error-500/12 dark:bg-error-500/20", text: "text-error-600 dark:text-error-400" },
  draft: { label: "Draft", bg: "bg-primary-300/12 dark:bg-primary-300/20", text: "text-primary-400 dark:text-primary-300" },
};

const FILTERS: { key: InvoiceStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "paid", label: "Paid" },
  { key: "pending", label: "Pending" },
  { key: "overdue", label: "Overdue" },
  { key: "draft", label: "Draft" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function InvoicesTable() {
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<InvoiceStatus | "all">("all");
  const [sortField, setSortField] = React.useState<SortField>("dueDate");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [expanded, setExpanded] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    let list = INVOICES;
    if (filter !== "all") list = list.filter((i) => i.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((i) => i.client.toLowerCase().includes(q) || i.number.toLowerCase().includes(q));
    }
    list = [...list].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortField === "amount") return (a.amount - b.amount) * mul;
      return (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()) * mul;
    });
    return list;
  }, [filter, search, sortField, sortDir]);

  const counts = React.useMemo(() => {
    const c: Record<string, number> = { all: INVOICES.length };
    for (const inv of INVOICES) c[inv.status] = (c[inv.status] ?? 0) + 1;
    return c;
  }, []);

  const outstanding = React.useMemo(
    () => INVOICES.filter((i) => i.status === "pending" || i.status === "overdue").reduce((s, i) => s + i.amount, 0),
    []
  );

  function toggleSort(field: SortField) {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((i) => i.id)));
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <CaretDown size={14} className="text-text-muted/40" />;
    return sortDir === "asc" ? <CaretUp size={14} className="text-primary-500" /> : <CaretDown size={14} className="text-primary-500" />;
  };

  return (
    <div data-testid="invoices-page" className="relative min-h-screen overflow-hidden bg-surface px-4 py-10 sm:px-6 lg:px-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric bg */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-48 -right-48 h-[600px] w-[600px] rounded-full bg-primary-500/8 blur-3xl dark:bg-primary-500/5" style={{ animation: "glow-pulse 7s ease-in-out infinite" }} />
        <div className="absolute -bottom-48 -left-48 h-[500px] w-[500px] rounded-full bg-secondary-500/8 blur-3xl dark:bg-secondary-500/5" style={{ animation: "glow-pulse 9s ease-in-out infinite 3s" }} />
      </div>

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8" style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) both" }}>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">Invoices</h1>
          <p className="mt-1.5 text-text-secondary">Manage and track all client invoices.</p>
        </div>

        {/* Outstanding card */}
        <div
          data-testid="invoices-outstanding-card"
          className="mb-8 flex items-center gap-4 rounded-2xl border border-warning-500/20 bg-warning-500/5 p-5 shadow-lg shadow-warning-500/5 dark:border-warning-500/15 dark:bg-warning-500/8"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) .08s both" }}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-warning-500/15 text-warning-600 dark:text-warning-400">
            <CurrencyDollar size={22} weight="duotone" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-secondary">Total Outstanding</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-text-primary">{fmt(outstanding)}</p>
          </div>
        </div>

        {/* Filters + Search */}
        <div
          data-testid="invoices-filter-bar"
          className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) .14s both" }}
        >
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <Funnel size={16} className="mr-1 shrink-0 text-text-muted" />
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-all active:scale-[0.98]",
                  filter === f.key
                    ? "bg-primary-500/12 text-primary-600 shadow-sm shadow-primary-500/10 dark:text-primary-400"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                )}
              >
                {f.label}
                <span className="font-mono text-xs tabular-nums opacity-60">{counts[f.key] ?? 0}</span>
              </button>
            ))}
          </div>
          <div data-testid="invoices-search" className="relative">
            <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search client or invoice..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-4 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-primary-500/40 focus:outline-none focus:ring-2 focus:ring-primary-500/20 sm:w-64"
            />
          </div>
        </div>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <div
            data-testid="invoices-bulk-actions"
            className="mb-4 flex items-center gap-3 rounded-xl border border-primary-500/20 bg-primary-500/5 px-4 py-2.5"
          >
            <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
              {selected.size} selected
            </span>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 px-3 py-1.5 text-xs font-semibold text-surface shadow shadow-primary-500/25 transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <PaperPlaneTilt size={14} weight="bold" />
              Send Reminder
            </button>
          </div>
        )}

        {/* Table */}
        <div
          data-testid="invoices-table"
          className="overflow-hidden rounded-2xl border border-border bg-surface shadow-lg shadow-primary-900/3 dark:shadow-primary-900/8"
          style={{ animation: "fade-up .5s cubic-bezier(.16,1,.3,1) .2s both" }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-hover/60">
                  <th className="w-10 py-3 pl-4 pr-2">
                    <button type="button" onClick={toggleAll} className="text-text-muted transition-colors hover:text-primary-500">
                      {selected.size === filtered.length && filtered.length > 0
                        ? <CheckSquare size={18} weight="duotone" />
                        : <Square size={18} />}
                    </button>
                  </th>
                  <th className="py-3 px-3 font-semibold text-text-secondary">Invoice #</th>
                  <th className="py-3 px-3 font-semibold text-text-secondary">Client</th>
                  <th className="py-3 px-3 font-semibold text-text-secondary">
                    <button type="button" onClick={() => toggleSort("amount")} className="inline-flex items-center gap-1 transition-colors hover:text-text-primary">
                      Amount <SortIcon field="amount" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-semibold text-text-secondary">Status</th>
                  <th className="py-3 px-3 font-semibold text-text-secondary">
                    <button type="button" onClick={() => toggleSort("dueDate")} className="inline-flex items-center gap-1 transition-colors hover:text-text-primary">
                      Due Date <SortIcon field="dueDate" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-semibold text-text-secondary">Issued</th>
                  <th className="w-10 py-3 pr-4" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv, idx) => {
                  const sc = STATUS_CONFIG[inv.status];
                  const isExpanded = expanded === inv.id;
                  return (
                    <React.Fragment key={inv.id}>
                      <tr
                        className={cn(
                          "border-b border-border/60 transition-colors hover:bg-surface-hover/50 cursor-pointer",
                          isExpanded && "bg-surface-hover/30"
                        )}
                        style={{ animation: `fade-up .4s cubic-bezier(.16,1,.3,1) ${0.22 + idx * 0.03}s both` }}
                        onClick={() => setExpanded(isExpanded ? null : inv.id)}
                      >
                        <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => toggleSelect(inv.id)} className="text-text-muted transition-colors hover:text-primary-500">
                            {selected.has(inv.id) ? <CheckSquare size={18} weight="duotone" className="text-primary-500" /> : <Square size={18} />}
                          </button>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-xs font-semibold tabular-nums text-text-primary">{inv.number}</td>
                        <td className="py-3.5 px-3 font-medium text-text-primary">{inv.client}</td>
                        <td className="py-3.5 px-3 font-mono text-sm font-semibold tabular-nums text-text-primary">{fmt(inv.amount)}</td>
                        <td className="py-3.5 px-3">
                          <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", sc.bg, sc.text)}>{sc.label}</span>
                        </td>
                        <td className="py-3.5 px-3 text-text-secondary">{fmtDate(inv.dueDate)}</td>
                        <td className="py-3.5 px-3 text-text-secondary">{fmtDate(inv.issuedDate)}</td>
                        <td className="py-3.5 pr-4">
                          <CaretRight
                            size={16}
                            className={cn("text-text-muted transition-transform duration-200", isExpanded && "rotate-90")}
                          />
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={8} className="bg-surface-hover/20 px-4 pb-4 pt-2" style={{ animation: "slide-down .3s cubic-bezier(.16,1,.3,1) both" }}>
                            <div data-testid="invoices-row-expand" className="ml-10 rounded-xl border border-border/60 bg-surface p-4">
                              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">Line Items</p>
                              <div className="space-y-2">
                                {inv.lineItems.map((li, liIdx) => (
                                  <div key={liIdx} className="flex items-center justify-between text-sm">
                                    <span className="text-text-secondary">{li.description}</span>
                                    <span className="font-mono tabular-nums text-text-primary">
                                      {li.qty} x {fmt(li.rate)} = {fmt(li.qty * li.rate)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <div className="mt-3 flex justify-end border-t border-border/60 pt-3">
                                <span className="font-mono text-sm font-bold tabular-nums text-text-primary">{fmt(inv.amount)}</span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-16 text-center">
                      <Receipt size={40} weight="duotone" className="mx-auto mb-3 text-text-muted/40" />
                      <p className="text-sm text-text-muted">No invoices match your filters.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
