"use client";

import * as React from "react";
import {
  Database,
  Globe,
  Table,
  GoogleLogo,
  Lightning,
  CloudArrowUp,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  WarningCircle,
  Plugs,
  ArrowsClockwise,
  Eye,
  CalendarBlank,
  Clock,
  X,
  Spinner,
  CaretDown,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.93)}100%{opacity:1;transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;transform:translateY(-8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes pulseRing{0%{box-shadow:0 0 0 0 var(--pulse-color)}70%{box-shadow:0 0 0 8px transparent}100%{box-shadow:0 0 0 0 transparent}}`;

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Source {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  description: string;
  fields: { label: string; placeholder: string; type: string }[];
}

type ConnectionStatus = "idle" | "testing" | "success" | "error";
type ScheduleMode = "one-time" | "daily" | "weekly";
type SyncDirection = "one-way" | "two-way";

/* ------------------------------------------------------------------ */
/*  Sources                                                            */
/* ------------------------------------------------------------------ */

const SOURCES: Source[] = [
  {
    id: "database",
    name: "Database",
    icon: Database,
    color: "tertiary",
    description: "PostgreSQL, MySQL, or SQLite",
    fields: [
      { label: "Connection String", placeholder: "postgresql://user:pass@host:5432/db", type: "text" },
      { label: "Schema", placeholder: "public", type: "text" },
    ],
  },
  {
    id: "api",
    name: "API Endpoint",
    icon: Globe,
    color: "secondary",
    description: "REST or GraphQL API",
    fields: [
      { label: "Endpoint URL", placeholder: "https://api.example.com/v1/records", type: "text" },
      { label: "API Key", placeholder: "sk_live_...", type: "password" },
      { label: "Auth Header", placeholder: "Authorization", type: "text" },
    ],
  },
  {
    id: "sheets",
    name: "Google Sheets",
    icon: GoogleLogo,
    color: "accent",
    description: "Import from spreadsheets",
    fields: [
      { label: "Spreadsheet URL", placeholder: "https://docs.google.com/spreadsheets/d/...", type: "text" },
      { label: "Sheet Name", placeholder: "Sheet1", type: "text" },
    ],
  },
  {
    id: "airtable",
    name: "Airtable",
    icon: Table,
    color: "primary",
    description: "Bases and tables",
    fields: [
      { label: "Base ID", placeholder: "appXXXXXXXXXXXXXX", type: "text" },
      { label: "API Token", placeholder: "pat...", type: "password" },
    ],
  },
  {
    id: "salesforce",
    name: "Salesforce",
    icon: Lightning,
    color: "secondary",
    description: "CRM objects and reports",
    fields: [
      { label: "Instance URL", placeholder: "https://myorg.salesforce.com", type: "text" },
      { label: "Client ID", placeholder: "3MVG9...", type: "text" },
      { label: "Client Secret", placeholder: "...", type: "password" },
    ],
  },
  {
    id: "webhook",
    name: "Webhook",
    icon: CloudArrowUp,
    color: "tertiary",
    description: "Push data via webhook URL",
    fields: [
      { label: "Webhook Secret", placeholder: "whsec_...", type: "password" },
    ],
  },
];

const PREVIEW_COLS = ["id", "name", "email", "status", "created_at"];
const PREVIEW_ROWS = [
  ["1001", "Ada Lovelace", "ada@example.com", "active", "2025-03-15"],
  ["1002", "Grace Hopper", "grace@example.com", "active", "2025-03-18"],
  ["1003", "Alan Turing", "alan@example.com", "pending", "2025-04-01"],
  ["1004", "Margaret Hamilton", "margaret@example.com", "active", "2025-04-03"],
  ["1005", "Linus Torvalds", "linus@example.com", "inactive", "2025-04-04"],
  ["1006", "Tim Berners-Lee", "tim@example.com", "active", "2025-04-04"],
  ["1007", "Vint Cerf", "vint@example.com", "active", "2025-04-04"],
  ["1008", "Radia Perlman", "radia@example.com", "pending", "2025-04-04"],
  ["1009", "Barbara Liskov", "barbara@example.com", "active", "2025-04-04"],
  ["1010", "Dennis Ritchie", "dennis@example.com", "inactive", "2025-04-04"],
];

const DEST_FIELDS = ["ID", "Full Name", "Email Address", "Account Status", "Signup Date", "— Skip —"];

const TABLE_OPTIONS = ["users", "contacts", "leads", "accounts", "transactions"];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ImportConnector() {
  const [selectedSource, setSelectedSource] = React.useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = React.useState<ConnectionStatus>("idle");
  const [formValues, setFormValues] = React.useState<Record<string, string>>({});
  const [selectedTable, setSelectedTable] = React.useState("");
  const [mappings, setMappings] = React.useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    PREVIEW_COLS.forEach((c, i) => { m[c] = DEST_FIELDS[i] ?? DEST_FIELDS[DEST_FIELDS.length - 1]; });
    return m;
  });
  const [schedule, setSchedule] = React.useState<ScheduleMode>("one-time");
  const [syncDir, setSyncDir] = React.useState<SyncDirection>("one-way");
  const [showPreview, setShowPreview] = React.useState(false);

  const source = SOURCES.find((s) => s.id === selectedSource);

  const testConnection = () => {
    setConnectionStatus("testing");
    setTimeout(() => {
      const hasValues = source?.fields.every((f) => formValues[f.label]?.trim());
      setConnectionStatus(hasValues ? "success" : "error");
    }, 1500);
  };

  const resetConnection = () => {
    setSelectedSource(null);
    setConnectionStatus("idle");
    setFormValues({});
    setSelectedTable("");
    setShowPreview(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50/30 to-tertiary-50/20 dark:from-primary-950 dark:via-secondary-950/30 dark:to-tertiary-950/20 p-4 flex items-start justify-center pt-12">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="w-full max-w-3xl" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50">Connect a source</h1>
            <p className="text-sm text-primary-500 dark:text-primary-400 mt-0.5">Import data from external services and databases.</p>
          </div>
          {source && (
            <button
              onClick={resetConnection}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200 transition-colors duration-200"
              aria-label="Go back to source selection"
            >
              <ArrowLeft weight="bold" className="w-4 h-4" />
              All sources
            </button>
          )}
        </div>

        {/* Source cards grid */}
        {!source && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {SOURCES.map((s, i) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedSource(s.id)}
                  className={cn(
                    "group rounded-xl border p-5 text-left transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]",
                    "bg-white/60 dark:bg-primary-900/40 backdrop-blur-sm",
                    "border-primary-200/50 dark:border-primary-700/40",
                    "hover:border-secondary-300 dark:hover:border-secondary-600",
                    "hover:shadow-lg hover:shadow-primary-900/5 dark:hover:shadow-primary-950/20",
                  )}
                  style={{ animation: `scaleIn 0.4s ${SPRING} ${i * 60}ms both` }}
                  aria-label={`Connect to ${s.name}`}
                >
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-colors duration-300", `bg-${s.color}-100 dark:bg-${s.color}-900/30 group-hover:bg-${s.color}-200/80 dark:group-hover:bg-${s.color}-800/40`)}>
                    <Icon weight="duotone" className={cn("w-5 h-5", `text-${s.color}-600 dark:text-${s.color}-400`)} />
                  </div>
                  <p className="text-sm font-semibold text-primary-800 dark:text-primary-100">{s.name}</p>
                  <p className="text-xs text-primary-400 dark:text-primary-500 mt-0.5">{s.description}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* Selected source: connection form */}
        {source && (
          <div className="rounded-2xl bg-white/65 dark:bg-primary-900/50 backdrop-blur-xl border border-primary-200/50 dark:border-primary-700/50 shadow-xl shadow-primary-900/5 dark:shadow-primary-950/30 p-8" style={{ animation: `scaleIn 0.4s ${SPRING} both` }}>
            {/* Source header */}
            <div className="flex items-center gap-3 mb-6">
              <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center", `bg-${source.color}-100 dark:bg-${source.color}-900/30`)}>
                <source.icon weight="duotone" className={cn("w-5.5 h-5.5", `text-${source.color}-600 dark:text-${source.color}-400`)} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-primary-900 dark:text-primary-50">{source.name}</h2>
                <p className="text-xs text-primary-500 dark:text-primary-400">{source.description}</p>
              </div>
              {connectionStatus === "success" && (
                <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-tertiary-100 dark:bg-tertiary-900/30 text-tertiary-700 dark:text-tertiary-300" style={{ animation: `scaleIn 0.3s ${SPRING} both` }}>
                  <CheckCircle weight="fill" className="w-3.5 h-3.5" />
                  Connected
                </span>
              )}
            </div>

            {/* Connection fields */}
            <div className="space-y-4 mb-6">
              {source.fields.map((field, i) => (
                <div key={field.label} style={{ animation: `fadeInUp 0.4s ${SPRING} ${i * 60}ms both` }}>
                  <label className="block text-xs font-medium text-primary-600 dark:text-primary-300 mb-1.5">{field.label}</label>
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    value={formValues[field.label] ?? ""}
                    onChange={(e) => setFormValues((v) => ({ ...v, [field.label]: e.target.value }))}
                    disabled={connectionStatus === "success"}
                    className="w-full px-4 py-2.5 rounded-xl bg-primary-50/50 dark:bg-primary-800/30 border border-primary-200/60 dark:border-primary-700/50 text-sm text-primary-800 dark:text-primary-200 placeholder:text-primary-400 dark:placeholder:text-primary-500 outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50 transition-all duration-200 disabled:opacity-60"
                    aria-label={field.label}
                  />
                </div>
              ))}
            </div>

            {/* Test connection button */}
            {connectionStatus !== "success" && (
              <button
                onClick={testConnection}
                disabled={connectionStatus === "testing"}
                className={cn(
                  "w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-medium text-sm transition-all duration-300 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-tertiary-400/50 focus-visible:ring-offset-2",
                  connectionStatus === "testing"
                    ? "bg-primary-200 dark:bg-primary-700 text-primary-500 dark:text-primary-400 cursor-wait"
                    : connectionStatus === "error"
                    ? "bg-accent-500 hover:bg-accent-600 dark:bg-accent-400 dark:hover:bg-accent-500 text-white"
                    : "bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-400 dark:hover:bg-tertiary-500 text-white hover:-translate-y-0.5",
                )}
                aria-label="Test connection"
              >
                {connectionStatus === "testing" ? (
                  <><Spinner weight="bold" className="w-4 h-4 animate-spin" />Testing connection...</>
                ) : connectionStatus === "error" ? (
                  <><WarningCircle weight="bold" className="w-4 h-4" />Retry connection</>
                ) : (
                  <><Plugs weight="bold" className="w-4 h-4" />Test connection</>
                )}
              </button>
            )}

            {/* Error message */}
            {connectionStatus === "error" && (
              <p className="mt-3 text-xs text-accent-600 dark:text-accent-400 text-center" style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}>
                Connection failed. Check your credentials and try again.
              </p>
            )}

            {/* Post-connection: table selector, mapping, schedule */}
            {connectionStatus === "success" && (
              <div className="mt-6 space-y-6" style={{ animation: `slideDown 0.5s ${SPRING} both` }}>
                {/* Table selector */}
                <div>
                  <label className="block text-xs font-semibold text-primary-600 dark:text-primary-300 mb-2 uppercase tracking-wider">Select table</label>
                  <div className="relative">
                    <select
                      value={selectedTable}
                      onChange={(e) => setSelectedTable(e.target.value)}
                      className="w-full appearance-none px-4 py-2.5 rounded-xl bg-primary-50/50 dark:bg-primary-800/30 border border-primary-200/60 dark:border-primary-700/50 text-sm text-primary-800 dark:text-primary-200 outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50 transition-all duration-200 pr-10"
                      aria-label="Select source table"
                    >
                      <option value="">Choose a table...</option>
                      {TABLE_OPTIONS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <CaretDown weight="bold" className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400 pointer-events-none" />
                  </div>
                </div>

                {selectedTable && (
                  <>
                    {/* Field mapping */}
                    <div>
                      <label className="block text-xs font-semibold text-primary-600 dark:text-primary-300 mb-2 uppercase tracking-wider">Field mapping</label>
                      <div className="space-y-2">
                        {PREVIEW_COLS.map((col, i) => (
                          <div
                            key={col}
                            className="flex items-center gap-3 rounded-xl bg-primary-50/50 dark:bg-primary-800/20 border border-primary-200/40 dark:border-primary-700/30 px-4 py-2.5"
                            style={{ animation: `fadeInUp 0.35s ${SPRING} ${i * 50}ms both` }}
                          >
                            <code className="text-xs font-mono text-primary-700 dark:text-primary-300 bg-primary-100 dark:bg-primary-800 px-2 py-0.5 rounded-md flex-1 truncate">{col}</code>
                            <ArrowRight weight="bold" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500 flex-shrink-0" />
                            <select
                              value={mappings[col] ?? ""}
                              onChange={(e) => setMappings((m) => ({ ...m, [col]: e.target.value }))}
                              className="flex-1 px-3 py-1.5 rounded-lg bg-white/60 dark:bg-primary-900/40 border border-primary-200/50 dark:border-primary-700/40 text-xs text-primary-800 dark:text-primary-100 outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50"
                              aria-label={`Map ${col} to destination`}
                            >
                              {DEST_FIELDS.map((d) => (
                                <option key={d} value={d}>{d}</option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Schedule & sync */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-primary-600 dark:text-primary-300 mb-2 uppercase tracking-wider">Schedule</label>
                        <div className="flex gap-1.5">
                          {(["one-time", "daily", "weekly"] as const).map((mode) => (
                            <button
                              key={mode}
                              onClick={() => setSchedule(mode)}
                              className={cn(
                                "flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 active:scale-[0.98]",
                                schedule === mode
                                  ? "bg-tertiary-100 dark:bg-tertiary-900/30 text-tertiary-700 dark:text-tertiary-300 border border-tertiary-300 dark:border-tertiary-700"
                                  : "bg-primary-50/50 dark:bg-primary-800/20 text-primary-500 dark:text-primary-400 border border-primary-200/50 dark:border-primary-700/30 hover:bg-primary-100/60 dark:hover:bg-primary-800/40",
                              )}
                              aria-label={`Schedule: ${mode}`}
                            >
                              {mode === "one-time" ? <Clock weight="bold" className="w-3 h-3" /> : <CalendarBlank weight="bold" className="w-3 h-3" />}
                              <span className="capitalize">{mode.replace("-", " ")}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-primary-600 dark:text-primary-300 mb-2 uppercase tracking-wider">Sync direction</label>
                        <div className="flex gap-1.5">
                          {(["one-way", "two-way"] as const).map((dir) => (
                            <button
                              key={dir}
                              onClick={() => setSyncDir(dir)}
                              className={cn(
                                "flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 active:scale-[0.98]",
                                syncDir === dir
                                  ? "bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-300 border border-secondary-300 dark:border-secondary-700"
                                  : "bg-primary-50/50 dark:bg-primary-800/20 text-primary-500 dark:text-primary-400 border border-primary-200/50 dark:border-primary-700/30 hover:bg-primary-100/60 dark:hover:bg-primary-800/40",
                              )}
                              aria-label={`Sync direction: ${dir}`}
                            >
                              {dir === "two-way" ? <ArrowsClockwise weight="bold" className="w-3 h-3" /> : <ArrowRight weight="bold" className="w-3 h-3" />}
                              <span className="capitalize">{dir.replace("-", " ")}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Test import preview */}
                    {!showPreview ? (
                      <button
                        onClick={() => setShowPreview(true)}
                        className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-secondary-300 dark:border-secondary-700 bg-secondary-50/50 dark:bg-secondary-900/20 text-sm font-medium text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100/60 dark:hover:bg-secondary-900/40 transition-all duration-200 active:scale-[0.98]"
                        aria-label="Preview first 10 rows"
                      >
                        <Eye weight="bold" className="w-4 h-4" />
                        Test import: preview first 10 rows
                      </button>
                    ) : (
                      <div style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-xs font-semibold text-primary-600 dark:text-primary-300 uppercase tracking-wider">
                            Preview ({PREVIEW_ROWS.length} rows)
                          </p>
                          <button
                            onClick={() => setShowPreview(false)}
                            className="p-1 rounded-md hover:bg-primary-200/60 dark:hover:bg-primary-700/40 transition-colors"
                            aria-label="Close preview"
                          >
                            <X weight="bold" className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400" />
                          </button>
                        </div>
                        <div className="overflow-x-auto rounded-xl border border-primary-200/50 dark:border-primary-700/40">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="bg-primary-100/60 dark:bg-primary-800/40">
                                {PREVIEW_COLS.map((c) => (
                                  <th key={c} className="px-3 py-2 text-left font-semibold text-primary-600 dark:text-primary-300">{mappings[c] !== "— Skip —" ? mappings[c] : c}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {PREVIEW_ROWS.map((row, ri) => (
                                <tr key={ri} className="border-t border-primary-200/30 dark:border-primary-700/30 bg-white/40 dark:bg-primary-900/20">
                                  {row.map((cell, ci) => (
                                    <td key={ci} className="px-3 py-2 text-primary-800 dark:text-primary-200 truncate max-w-[120px]">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Start import */}
                    <button
                      className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-400 dark:hover:bg-tertiary-500 text-white font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-tertiary-400/50 focus-visible:ring-offset-2 shadow-lg shadow-tertiary-500/20"
                      aria-label="Start full import"
                    >
                      <CloudArrowUp weight="bold" className="w-4.5 h-4.5" />
                      Start import from {selectedTable}
                      <ArrowRight weight="bold" className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
