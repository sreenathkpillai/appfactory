"use client";

import * as React from "react";
import {
  MagnifyingGlass,
  Plus,
  PencilSimple,
  TrashSimple,
  FunnelSimple,
  CaretUpDown,
  Check,
  CaretLeft,
  CaretRight,
  Export,
  X,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface CrudPageProps {
  modelName?: string;
  modelNamePlural?: string;
}

type SortDir = "asc" | "desc" | null;

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:200px}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-400px 0}100%{background-position:400px 0}}
@keyframes checkPop{0%{transform:scale(0)}60%{transform:scale(1.2)}100%{transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const COLUMNS = ["Name", "Status", "Category", "Value", "Updated"] as const;

const ROWS = [
  { id: 1, name: "Aria Nakamura", status: "Active", category: "Enterprise", value: "$12,480", updated: "2 hours ago" },
  { id: 2, name: "Tomás Herrera", status: "Pending", category: "Starter", value: "$3,210", updated: "5 hours ago" },
  { id: 3, name: "Ife Okonkwo", status: "Active", category: "Pro", value: "$8,740", updated: "1 day ago" },
  { id: 4, name: "Lena Johansson", status: "Inactive", category: "Enterprise", value: "$21,300", updated: "3 days ago" },
  { id: 5, name: "Ravi Patel", status: "Active", category: "Pro", value: "$6,590", updated: "4 days ago" },
  { id: 6, name: "Camille Dubois", status: "Pending", category: "Starter", value: "$1,870", updated: "1 week ago" },
];

const STATUS_COLORS: Record<string, string> = {
  Active: "bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300",
  Pending: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300",
  Inactive: "bg-primary-100 text-primary-500 dark:bg-primary-800 dark:text-primary-400",
};

const CATEGORIES = ["All", "Enterprise", "Pro", "Starter"];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function CrudTableView({
  modelName = "{{MODEL_NAME}}",
  modelNamePlural = "{{MODEL_NAME_PLURAL}}",
}: CrudPageProps) {
  const [search, setSearch] = React.useState("");
  const [sortCol, setSortCol] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<SortDir>(null);
  const [selected, setSelected] = React.useState<Set<number>>(new Set());
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [activeFilter, setActiveFilter] = React.useState("All");
  const [page, setPage] = React.useState(1);
  const [expandedRow, setExpandedRow] = React.useState<number | null>(null);
  const perPage = 5;

  const filtered = ROWS.filter((r) => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = activeFilter === "All" || r.category === activeFilter;
    return matchSearch && matchFilter;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (!sortCol || !sortDir) return 0;
    const key = sortCol.toLowerCase() as keyof typeof a;
    const av = String(a[key] ?? ""), bv = String(b[key] ?? "");
    return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const pageRows = sorted.slice((page - 1) * perPage, page * perPage);
  const allSelected = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));

  function toggleSort(col: string) {
    if (sortCol === col) {
      setSortDir(sortDir === "asc" ? "desc" : sortDir === "desc" ? null : "asc");
      if (sortDir === "desc") setSortCol(null);
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  }

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(pageRows.map((r) => r.id)));
  }

  function toggleOne(id: number) {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  }

  return (
    <div
      data-testid="crud-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric mesh */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-accent-500/[0.04] dark:bg-accent-400/[0.03] blur-3xl" />
        <div className="absolute bottom-[-15%] left-[-5%] w-[500px] h-[500px] rounded-full bg-secondary-500/[0.04] dark:bg-secondary-400/[0.03] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex items-end justify-between mb-6" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
              {modelNamePlural}
            </h1>
            <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
              Manage your {modelNamePlural.toLowerCase()} records
            </p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-white px-4 py-2.5 text-sm font-medium shadow-sm hover:shadow-md transition-all duration-300"
            style={{ transitionTimingFunction: SPRING }}
            aria-label={`Add new ${modelName}`}
          >
            <Plus weight="bold" className="w-4 h-4" />
            Add {modelName}
          </button>
        </div>

        {/* Toolbar */}
        <div
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
        >
          <div className="relative flex-1">
            <MagnifyingGlass weight="regular" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder={`Search ${modelNamePlural.toLowerCase()}...`}
              className="w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-white/70 dark:bg-primary-900/60 backdrop-blur-sm pl-10 pr-4 py-2.5 text-sm text-primary-800 dark:text-primary-100 placeholder:text-primary-400 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition-all duration-200"
              aria-label="Search records"
            />
          </div>

          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                activeFilter !== "All"
                  ? "border-accent-300 bg-accent-50 text-accent-700 dark:border-accent-700 dark:bg-accent-900/30 dark:text-accent-300"
                  : "border-primary-200 dark:border-primary-700 bg-white/70 dark:bg-primary-900/60 text-primary-600 dark:text-primary-300"
              }`}
              aria-expanded={filterOpen}
              aria-label="Filter records"
            >
              <FunnelSimple weight="bold" className="w-4 h-4" />
              {activeFilter === "All" ? "Filter" : activeFilter}
            </button>
            {filterOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-44 rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900 shadow-lg py-1 z-20"
                style={{ animation: `scaleIn 0.2s ${SPRING} both`, transformOrigin: "top right" }}
                role="listbox"
                aria-label="Category filter"
              >
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    role="option"
                    aria-selected={activeFilter === cat}
                    onClick={() => { setActiveFilter(cat); setFilterOpen(false); setPage(1); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-primary-700 dark:text-primary-200 hover:bg-primary-50 dark:hover:bg-primary-800 transition-colors"
                  >
                    {activeFilter === cat && <Check weight="bold" className="w-3.5 h-3.5 text-accent-500" style={{ animation: `checkPop 0.3s ${SPRING}` }} />}
                    <span className={activeFilter !== cat ? "pl-5.5" : ""}>{cat}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <div
            className="flex items-center gap-3 mb-3 px-4 py-2.5 rounded-lg bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-800"
            style={{ animation: `slideDown 0.3s ${SPRING} both` }}
            role="toolbar"
            aria-label="Bulk actions"
          >
            <span className="text-sm font-medium text-accent-700 dark:text-accent-300">{selected.size} selected</span>
            <div className="h-4 w-px bg-accent-200 dark:bg-accent-700" />
            <button className="inline-flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-300 hover:text-error-600 dark:hover:text-error-400 transition-colors">
              <TrashSimple weight="bold" className="w-3.5 h-3.5" /> Delete
            </button>
            <button className="inline-flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-300 hover:text-accent-600 dark:hover:text-accent-400 transition-colors">
              <Export weight="bold" className="w-3.5 h-3.5" /> Export
            </button>
            <button onClick={() => setSelected(new Set())} className="ml-auto text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors" aria-label="Clear selection">
              <X weight="bold" className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Table */}
        <div
          className="rounded-xl border border-primary-200/60 dark:border-primary-800/60 bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm overflow-hidden shadow-sm"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 160ms both` }}
        >
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4">
              <svg width="120" height="100" viewBox="0 0 120 100" fill="none" className="mb-6 opacity-60">
                <rect x="10" y="20" width="100" height="70" rx="8" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" strokeDasharray="6 4" />
                <circle cx="60" cy="45" r="12" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" />
                <path d="M55 45h10M60 40v10" className="stroke-primary-400 dark:stroke-primary-500" strokeWidth="2" strokeLinecap="round" />
                <rect x="35" y="65" width="50" height="6" rx="3" className="fill-primary-200 dark:fill-primary-700" />
                <rect x="45" y="75" width="30" height="4" rx="2" className="fill-primary-150 dark:fill-primary-750" opacity="0.6" />
              </svg>
              <p className="text-base font-medium text-primary-700 dark:text-primary-200">No records yet</p>
              <p className="text-sm text-primary-400 dark:text-primary-500 mt-1 mb-4">Create your first {modelName.toLowerCase()} to get started</p>
              <button className="inline-flex items-center gap-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-white px-4 py-2.5 text-sm font-medium transition-all duration-200">
                <Plus weight="bold" className="w-4 h-4" /> Add {modelName}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="grid">
                <thead>
                  <tr className="sticky top-0 z-10 bg-primary-50/90 dark:bg-primary-900/90 backdrop-blur border-b border-primary-200/60 dark:border-primary-800/60">
                    <th className="w-12 px-4 py-3">
                      <button
                        onClick={toggleAll}
                        className={`w-4.5 h-4.5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                          allSelected ? "bg-accent-500 border-accent-500" : "border-primary-300 dark:border-primary-600 hover:border-accent-400"
                        }`}
                        aria-label="Select all rows"
                      >
                        {allSelected && <Check weight="bold" className="w-3 h-3 text-white" />}
                      </button>
                    </th>
                    {COLUMNS.map((col) => (
                      <th
                        key={col}
                        className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400 cursor-pointer select-none hover:text-primary-700 dark:hover:text-primary-200 transition-colors"
                        onClick={() => toggleSort(col)}
                        aria-sort={sortCol === col ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                      >
                        <span className="inline-flex items-center gap-1">
                          {col}
                          <CaretUpDown weight="bold" className={`w-3.5 h-3.5 transition-colors ${sortCol === col ? "text-accent-500" : "text-primary-300 dark:text-primary-600"}`} />
                        </span>
                      </th>
                    ))}
                    <th className="w-24 px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row, i) => {
                    const isSelected = selected.has(row.id);
                    const isExpanded = expandedRow === row.id;
                    return (
                      <React.Fragment key={row.id}>
                        <tr
                          className={`group border-b border-primary-100 dark:border-primary-800/40 cursor-pointer transition-all duration-200 ${
                            isSelected
                              ? "bg-accent-50/50 dark:bg-accent-900/10"
                              : "hover:bg-primary-50/80 dark:hover:bg-primary-800/30"
                          }`}
                          style={{ animation: `fadeInUp 0.35s ${SPRING} ${200 + i * 50}ms both` }}
                          onClick={() => setExpandedRow(isExpanded ? null : row.id)}
                          data-testid="crud-row"
                        >
                          <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => toggleOne(row.id)}
                              className={`w-4.5 h-4.5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                                isSelected ? "bg-accent-500 border-accent-500" : "border-primary-300 dark:border-primary-600 group-hover:border-accent-400"
                              }`}
                              aria-label={`Select ${row.name}`}
                            >
                              {isSelected && <Check weight="bold" className="w-3 h-3 text-white" style={{ animation: `checkPop 0.3s ${SPRING}` }} />}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-primary-800 dark:text-primary-100">{row.name}</td>
                          <td className="px-4 py-3.5">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[row.status]}`}>
                              {row.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-primary-600 dark:text-primary-300">{row.category}</td>
                          <td className="px-4 py-3.5 font-medium tabular-nums text-primary-700 dark:text-primary-200">{row.value}</td>
                          <td className="px-4 py-3.5 text-primary-400 dark:text-primary-500">{row.updated}</td>
                          <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <button className="p-1.5 rounded-md hover:bg-primary-100 dark:hover:bg-primary-700 text-primary-400 hover:text-accent-600 dark:hover:text-accent-400 transition-all duration-200" aria-label={`Edit ${row.name}`}>
                                <PencilSimple weight="bold" className="w-4 h-4" />
                              </button>
                              <button className="p-1.5 rounded-md hover:bg-error-50 dark:hover:bg-error-900/30 text-primary-400 hover:text-error-600 dark:hover:text-error-400 transition-all duration-200" aria-label={`Delete ${row.name}`}>
                                <TrashSimple weight="bold" className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr style={{ animation: `slideDown 0.3s ${SPRING} both` }}>
                            <td colSpan={7} className="px-4 py-4 bg-primary-50/50 dark:bg-primary-900/30 border-b border-primary-100 dark:border-primary-800/40">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                {[["ID", `#${row.id}`], ["Category", row.category], ["Value", row.value], ["Updated", row.updated]].map(([l, v]) => (
                                  <div key={l}><span className="text-primary-400 dark:text-primary-500 text-xs uppercase tracking-wider">{l}</span><p className="mt-1 font-medium text-primary-700 dark:text-primary-200">{v}</p></div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {sorted.length > 0 && (
          <div
            className="flex items-center justify-between mt-4 px-1"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 400ms both` }}
          >
            <span className="text-sm text-primary-400 dark:text-primary-500">
              Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, sorted.length)} of {sorted.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
                aria-label="Previous page"
              >
                <CaretLeft weight="bold" className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-all duration-200 ${
                    p === page
                      ? "bg-accent-500 text-white shadow-sm"
                      : "text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800"
                  }`}
                  aria-label={`Page ${p}`}
                  aria-current={p === page ? "page" : undefined}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
                aria-label="Next page"
              >
                <CaretRight weight="bold" className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
