"use client";

import * as React from "react";
import {
  CaretUpDown,
  CaretUp,
  CaretDown,
  Funnel,
  PencilSimple,
  Check,
  X,
  Eye,
  EyeSlash,
  Export,
  CheckSquare,
  Square,
  LinkSimple,
  CurrencyDollar,
  ListBullets,
  MagnifyingGlass,
  DotsThree,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type FieldType = "text" | "number" | "date" | "dropdown" | "checkbox" | "url" | "currency" | "multi-select";

interface CustomColumn {
  id: string;
  name: string;
  type: FieldType;
  visible: boolean;
}

interface RowData {
  id: string;
  name: string;
  email: string;
  status: "active" | "inactive" | "pending";
  customFields: Record<string, string>;
}

type SortDir = "asc" | "desc" | null;

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.96)}100%{opacity:1;transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:200px}}`;

const STATUS_STYLES: Record<string, string> = {
  active:   "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  inactive: "bg-primary-100 text-primary-500 dark:bg-primary-800/40 dark:text-primary-400",
  pending:  "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/40 dark:text-tertiary-300",
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const CUSTOM_COLS: CustomColumn[] = [
  { id: "c1", name: "Company", type: "text", visible: true },
  { id: "c2", name: "Plan", type: "dropdown", visible: true },
  { id: "c3", name: "Revenue", type: "currency", visible: true },
  { id: "c4", name: "Website", type: "url", visible: true },
  { id: "c5", name: "Verified", type: "checkbox", visible: true },
  { id: "c6", name: "Start Date", type: "date", visible: false },
  { id: "c7", name: "Headcount", type: "number", visible: false },
  { id: "c8", name: "Tags", type: "multi-select", visible: true },
];

const ROWS: RowData[] = [
  { id: "r1", name: "Amara Chen",     email: "amara@nexuslabs.io",    status: "active",   customFields: { c1: "Nexus Labs",    c2: "Enterprise", c3: "125000", c4: "https://nexuslabs.io",    c5: "true",  c6: "2025-01-15", c7: "340", c8: "AI/ML,Cloud" } },
  { id: "r2", name: "Marcus Johnson", email: "marcus@helioscorp.com", status: "active",   customFields: { c1: "Helios Corp",   c2: "Growth",     c3: "48000",  c4: "https://helioscorp.com",  c5: "true",  c6: "2025-03-01", c7: "85",  c8: "Security" } },
  { id: "r3", name: "Sofia Reyes",    email: "sofia@verdantech.co",   status: "pending",  customFields: { c1: "Verdantech",    c2: "Starter",    c3: "12000",  c4: "https://verdantech.co",   c5: "false", c6: "2026-02-20", c7: "22",  c8: "DevOps,Mobile" } },
  { id: "r4", name: "Kai Nakamura",   email: "kai@strataflow.dev",    status: "active",   customFields: { c1: "StrataFlow",    c2: "Scale",      c3: "87500",  c4: "https://strataflow.dev",  c5: "true",  c6: "2025-06-10", c7: "150", c8: "Data,Cloud" } },
  { id: "r5", name: "Priya Sharma",   email: "priya@auroraai.com",    status: "inactive", customFields: { c1: "Aurora AI",     c2: "Enterprise", c3: "200000", c4: "https://auroraai.com",     c5: "false", c6: "2024-11-01", c7: "520", c8: "AI/ML,IoT" } },
  { id: "r6", name: "David Okafor",   email: "david@pulsedyn.io",     status: "active",   customFields: { c1: "Pulse Dynamics", c2: "Growth",    c3: "55000",  c4: "https://pulsedyn.io",     c5: "true",  c6: "2025-09-12", c7: "67",  c8: "Mobile" } },
  { id: "r7", name: "Lena Fischer",   email: "lena@novacircuit.de",   status: "pending",  customFields: { c1: "NovaCircuit",   c2: "Scale",      c3: "72000",  c4: "https://novacircuit.de",  c5: "false", c6: "2026-01-05", c7: "110", c8: "Security,DevOps" } },
];

/* ------------------------------------------------------------------ */
/*  Cell renderer                                                      */
/* ------------------------------------------------------------------ */

function CellValue({ col, value }: { col: CustomColumn; value: string }) {
  switch (col.type) {
    case "checkbox":
      return value === "true" ? (
        <Check size={15} weight="bold" className="text-green-600 dark:text-green-400" />
      ) : (
        <X size={13} className="text-primary-300 dark:text-primary-600" />
      );

    case "currency":
      return (
        <span className="tabular-nums text-green-700 dark:text-green-400 font-medium">
          ${Number(value).toLocaleString()}
        </span>
      );

    case "url":
      return (
        <span className="flex items-center gap-1 text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors cursor-pointer">
          <LinkSimple size={12} />
          <span className="truncate max-w-[140px] underline underline-offset-2 decoration-primary-300 dark:decoration-primary-600">
            {value.replace(/^https?:\/\//, "")}
          </span>
        </span>
      );

    case "dropdown":
      return (
        <span className={cn(
          "inline-block rounded-md px-2 py-0.5 text-xs font-medium",
          "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300",
        )}>
          {value}
        </span>
      );

    case "multi-select": {
      const tags = value.split(",").filter(Boolean);
      return (
        <div className="flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span key={tag} className={cn(
              "inline-block rounded px-1.5 py-0.5 text-[10px] font-medium",
              "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/40 dark:text-tertiary-300",
            )}>
              {tag}
            </span>
          ))}
        </div>
      );
    }

    default:
      return <span className="text-primary-700 dark:text-primary-300">{value}</span>;
  }
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function FieldsTable() {
  const [columns, setColumns] = React.useState(CUSTOM_COLS);
  const [rows, setRows] = React.useState(ROWS);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [sortCol, setSortCol] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<SortDir>(null);
  const [filterCol, setFilterCol] = React.useState<string | null>(null);
  const [filterVal, setFilterVal] = React.useState("");
  const [editCell, setEditCell] = React.useState<{ rowId: string; colId: string } | null>(null);
  const [editValue, setEditValue] = React.useState("");
  const [showColPicker, setShowColPicker] = React.useState(false);
  const [bulkCol, setBulkCol] = React.useState<string | null>(null);
  const [bulkValue, setBulkValue] = React.useState("");

  const visibleCols = columns.filter((c) => c.visible);

  /* Sorting */
  const sortedRows = React.useMemo(() => {
    let result = [...rows];
    if (filterCol && filterVal) {
      result = result.filter((r) => {
        const v = r.customFields[filterCol] ?? "";
        return v.toLowerCase().includes(filterVal.toLowerCase());
      });
    }
    if (sortCol && sortDir) {
      result.sort((a, b) => {
        const av = sortCol === "_name" ? a.name : sortCol === "_email" ? a.email : (a.customFields[sortCol] ?? "");
        const bv = sortCol === "_name" ? b.name : sortCol === "_email" ? b.email : (b.customFields[sortCol] ?? "");
        const cmp = av.localeCompare(bv, undefined, { numeric: true });
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return result;
  }, [rows, sortCol, sortDir, filterCol, filterVal]);

  const toggleSort = (col: string) => {
    if (sortCol === col) {
      setSortDir(sortDir === "asc" ? "desc" : sortDir === "desc" ? null : "asc");
      if (sortDir === "desc") setSortCol(null);
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === sortedRows.length) setSelected(new Set());
    else setSelected(new Set(sortedRows.map((r) => r.id)));
  };

  const startEdit = (rowId: string, colId: string, currentValue: string) => {
    setEditCell({ rowId, colId });
    setEditValue(currentValue);
  };

  const commitEdit = () => {
    if (!editCell) return;
    setRows((prev) => prev.map((r) =>
      r.id === editCell.rowId
        ? { ...r, customFields: { ...r.customFields, [editCell.colId]: editValue } }
        : r,
    ));
    setEditCell(null);
  };

  const applyBulk = () => {
    if (!bulkCol || !bulkValue || selected.size === 0) return;
    setRows((prev) => prev.map((r) =>
      selected.has(r.id)
        ? { ...r, customFields: { ...r.customFields, [bulkCol]: bulkValue } }
        : r,
    ));
    setBulkCol(null);
    setBulkValue("");
    setSelected(new Set());
  };

  const toggleColumn = (colId: string) => {
    setColumns((prev) => prev.map((c) => c.id === colId ? { ...c, visible: !c.visible } : c));
  };

  const SortIcon = ({ col }: { col: string }) => {
    if (sortCol !== col) return <CaretUpDown size={12} className="text-primary-300 dark:text-primary-600" />;
    return sortDir === "asc"
      ? <CaretUp size={12} className="text-primary-600 dark:text-primary-300" />
      : <CaretDown size={12} className="text-primary-600 dark:text-primary-300" />;
  };

  const thCls = cn(
    "px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors",
    "text-primary-500 dark:text-primary-400",
    "hover:text-primary-700 dark:hover:text-primary-300",
  );

  const tdCls = "px-3 py-2.5 text-sm whitespace-nowrap";

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50/20 dark:from-primary-950 dark:via-primary-950 dark:to-secondary-950/20 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-7xl space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-[fadeInUp_0.4s_ease-out_both]">
          <div>
            <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50 tracking-tight flex items-center gap-2">
              <ListBullets size={22} weight="duotone" className="text-primary-500" />
              Records
            </h1>
            <p className="text-sm text-primary-500 dark:text-primary-400 mt-0.5">
              {sortedRows.length} records {selected.size > 0 && `(${selected.size} selected)`}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Filter */}
            <div className="relative">
              <MagnifyingGlass size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-primary-400" />
              <input
                value={filterVal}
                onChange={(e) => setFilterVal(e.target.value)}
                placeholder="Filter..."
                className={cn(
                  "rounded-lg border pl-8 pr-3 py-1.5 text-sm w-40 transition-all duration-200 outline-none",
                  "border-primary-200 bg-white text-primary-800 dark:border-primary-700 dark:bg-primary-950/80 dark:text-primary-200",
                  "focus:border-primary-400 focus:ring-2 focus:ring-primary-200/50 dark:focus:border-primary-500 dark:focus:ring-primary-800/50",
                )}
              />
            </div>
            {filterVal && (
              <select
                value={filterCol ?? ""}
                onChange={(e) => setFilterCol(e.target.value || null)}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-sm transition-all duration-200 outline-none",
                  "border-primary-200 bg-white dark:border-primary-700 dark:bg-primary-950/80 dark:text-primary-200",
                )}
              >
                <option value="">All columns</option>
                {visibleCols.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}

            {/* Column picker */}
            <div className="relative">
              <button
                onClick={() => setShowColPicker(!showColPicker)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
                  "border-primary-200 bg-white text-primary-600 hover:bg-primary-50",
                  "dark:border-primary-700 dark:bg-primary-900/60 dark:text-primary-300 dark:hover:bg-primary-800/60",
                  "flex items-center gap-1.5",
                )}
              >
                <Eye size={14} /> Columns
              </button>
              {showColPicker && (
                <div className={cn(
                  "absolute right-0 top-full mt-1 z-20 w-52 rounded-xl border p-2 space-y-0.5",
                  "border-primary-200 bg-white dark:border-primary-700 dark:bg-primary-950",
                  "shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)]",
                  "animate-[fadeInScale_0.2s_ease-out_both]",
                )}>
                  {columns.map((col) => (
                    <button
                      key={col.id}
                      onClick={() => toggleColumn(col.id)}
                      className={cn(
                        "flex items-center gap-2 w-full rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                        "hover:bg-primary-50 dark:hover:bg-primary-800/40",
                        col.visible ? "text-primary-700 dark:text-primary-300" : "text-primary-400 dark:text-primary-500",
                      )}
                    >
                      {col.visible ? <Eye size={13} /> : <EyeSlash size={13} />}
                      {col.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Export */}
            <button className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
              "border-primary-200 bg-white text-primary-600 hover:bg-primary-50",
              "dark:border-primary-700 dark:bg-primary-900/60 dark:text-primary-300 dark:hover:bg-primary-800/60",
              "flex items-center gap-1.5",
            )}>
              <Export size={14} /> Export
            </button>
          </div>
        </div>

        {/* Bulk edit bar */}
        {selected.size > 0 && (
          <div className={cn(
            "flex items-center gap-3 rounded-xl border px-4 py-2.5",
            "border-primary-300 bg-primary-50 dark:border-primary-700 dark:bg-primary-900/60",
            "animate-[fadeInScale_0.2s_ease-out_both]",
          )}>
            <span className="text-xs font-medium text-primary-600 dark:text-primary-300">{selected.size} selected</span>
            <select
              value={bulkCol ?? ""}
              onChange={(e) => setBulkCol(e.target.value || null)}
              className="rounded-md border border-primary-200 dark:border-primary-600 bg-white dark:bg-primary-900 px-2 py-1 text-xs dark:text-primary-200"
            >
              <option value="">Bulk edit field...</option>
              {visibleCols.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {bulkCol && (
              <>
                <input
                  value={bulkValue}
                  onChange={(e) => setBulkValue(e.target.value)}
                  placeholder="New value..."
                  className="rounded-md border border-primary-200 dark:border-primary-600 bg-white dark:bg-primary-900 px-2 py-1 text-xs w-32 dark:text-primary-200"
                />
                <button
                  onClick={applyBulk}
                  disabled={!bulkValue}
                  className="rounded-md bg-primary-600 text-white px-3 py-1 text-xs font-medium hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 transition-all active:scale-[0.98] disabled:opacity-40"
                >
                  Apply
                </button>
              </>
            )}
          </div>
        )}

        {/* Table */}
        <div className={cn(
          "rounded-2xl border overflow-hidden",
          "border-primary-200/60 bg-white dark:border-primary-800/40 dark:bg-primary-950/80",
          "shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.2)]",
          "animate-[fadeInUp_0.5s_ease-out_both]",
        )} style={{ animationTimingFunction: SPRING }}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-primary-100 dark:border-primary-800/60 bg-primary-25 dark:bg-primary-900/40">
                  <th className="px-3 py-2.5 w-10">
                    <button onClick={toggleAll} className="text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors">
                      {selected.size === sortedRows.length && sortedRows.length > 0
                        ? <CheckSquare size={16} weight="duotone" />
                        : <Square size={16} />}
                    </button>
                  </th>
                  <th className={thCls} onClick={() => toggleSort("_name")}>
                    <span className="flex items-center gap-1">Name <SortIcon col="_name" /></span>
                  </th>
                  <th className={thCls} onClick={() => toggleSort("_email")}>
                    <span className="flex items-center gap-1">Email <SortIcon col="_email" /></span>
                  </th>
                  <th className={cn(thCls, "cursor-default")}>Status</th>
                  {visibleCols.map((col) => (
                    <th key={col.id} className={thCls} onClick={() => toggleSort(col.id)}>
                      <span className="flex items-center gap-1">{col.name} <SortIcon col={col.id} /></span>
                    </th>
                  ))}
                  <th className="px-3 py-2.5 w-10" />
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((row, ri) => (
                  <tr
                    key={row.id}
                    className={cn(
                      "border-b border-primary-100/60 dark:border-primary-800/30 transition-colors",
                      selected.has(row.id)
                        ? "bg-primary-50/80 dark:bg-primary-900/40"
                        : "hover:bg-primary-25 dark:hover:bg-primary-900/20",
                      "animate-[fadeInUp_0.3s_ease-out_both]",
                    )}
                    style={{ animationDelay: `${ri * 30}ms`, animationTimingFunction: SPRING }}
                  >
                    <td className="px-3 py-2.5">
                      <button onClick={() => toggleSelect(row.id)} className="text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors">
                        {selected.has(row.id)
                          ? <CheckSquare size={16} weight="duotone" className="text-primary-600 dark:text-primary-400" />
                          : <Square size={16} />}
                      </button>
                    </td>
                    <td className={cn(tdCls, "font-medium text-primary-900 dark:text-primary-100")}>{row.name}</td>
                    <td className={cn(tdCls, "text-primary-500 dark:text-primary-400")}>{row.email}</td>
                    <td className={tdCls}>
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", STATUS_STYLES[row.status])}>
                        {row.status}
                      </span>
                    </td>
                    {visibleCols.map((col) => (
                      <td key={col.id} className={tdCls}>
                        {editCell?.rowId === row.id && editCell.colId === col.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              autoFocus
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onKeyDown={(e) => { if (e.key === "Enter") commitEdit(); if (e.key === "Escape") setEditCell(null); }}
                              className={cn(
                                "rounded border px-1.5 py-0.5 text-sm w-28 outline-none",
                                "border-primary-300 bg-white dark:border-primary-600 dark:bg-primary-900 dark:text-primary-200",
                                "focus:ring-2 focus:ring-primary-200/50 dark:focus:ring-primary-700/50",
                              )}
                            />
                            <button onClick={commitEdit} className="text-green-600 hover:text-green-700 dark:text-green-400 transition-colors">
                              <Check size={14} weight="bold" />
                            </button>
                            <button onClick={() => setEditCell(null)} className="text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors">
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEdit(row.id, col.id, row.customFields[col.id] ?? "")}
                            className="group/cell flex items-center gap-1.5 w-full text-left"
                          >
                            <CellValue col={col} value={row.customFields[col.id] ?? ""} />
                            <PencilSimple
                              size={11}
                              className="opacity-0 group-hover/cell:opacity-100 text-primary-300 dark:text-primary-600 transition-opacity shrink-0"
                            />
                          </button>
                        )}
                      </td>
                    ))}
                    <td className="px-3 py-2.5">
                      <button className="text-primary-300 hover:text-primary-500 dark:text-primary-600 dark:hover:text-primary-400 transition-colors">
                        <DotsThree size={16} weight="bold" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-primary-400 dark:text-primary-500 px-1 animate-[fadeInUp_0.4s_ease-out_both]" style={{ animationDelay: "300ms" }}>
          <span>{sortedRows.length} of {ROWS.length} records</span>
          <span>{visibleCols.length} of {columns.length} custom columns visible</span>
        </div>
      </div>
    </div>
  );
}
