"use client";

import * as React from "react";
import {
  ClipboardText,
  CloudArrowUp,
  CheckCircle,
  WarningCircle,
  TextT,
  Hash,
  CalendarBlank,
  EnvelopeSimple,
  ArrowRight,
  Clock,
  Trash,
  Eye,
  FileCsv,
  BracketsCurly,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.93)}100%{opacity:1;transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:600px}}
@keyframes pulseCheck{0%{transform:scale(0.6);opacity:0}60%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}`;

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type FieldType = "string" | "number" | "date" | "email";

interface DetectedField {
  name: string;
  type: FieldType;
  samples: string[];
}

interface ParsedRow {
  cells: string[];
  valid: boolean;
  errors: string[];
}

interface RecentImport {
  id: string;
  name: string;
  records: number;
  date: string;
  format: "CSV" | "JSON";
}

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const SAMPLE_CSV = `name,email,revenue,signup_date
Ada Lovelace,ada@example.com,142500,2025-03-15
Grace Hopper,grace@example.com,89300,2025-04-01
Alan Turing,,215000,2025-04-12
Margaret Hamilton,margaret@example.com,178900,not-a-date`;

const RECENT_IMPORTS: RecentImport[] = [
  { id: "r1", name: "Q1 Contacts", records: 1240, date: "2 hours ago", format: "CSV" },
  { id: "r2", name: "Product Catalog", records: 348, date: "Yesterday", format: "JSON" },
  { id: "r3", name: "Sales Pipeline", records: 892, date: "3 days ago", format: "CSV" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function detectType(values: string[]): FieldType {
  const nonEmpty = values.filter(Boolean);
  if (nonEmpty.length === 0) return "string";
  if (nonEmpty.every((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))) return "email";
  if (nonEmpty.every((v) => !isNaN(Number(v)) && v.trim() !== "")) return "number";
  if (nonEmpty.every((v) => !isNaN(Date.parse(v)) && /\d{4}/.test(v))) return "date";
  return "string";
}

function parseCSV(text: string): { fields: DetectedField[]; rows: ParsedRow[] } {
  const lines = text.trim().split("\n").map((l) => l.split(",").map((c) => c.trim()));
  if (lines.length < 2) return { fields: [], rows: [] };

  const headers = lines[0];
  const data = lines.slice(1);

  const fields: DetectedField[] = headers.map((h, ci) => {
    const colValues = data.map((r) => r[ci] ?? "");
    return { name: h, type: detectType(colValues), samples: colValues.slice(0, 3) };
  });

  const rows: ParsedRow[] = data.map((cells) => {
    const errors: string[] = [];
    cells.forEach((cell, ci) => {
      if (!cell && fields[ci]?.type === "email") errors.push(`${fields[ci].name}: missing value`);
      if (cell && fields[ci]?.type === "date" && isNaN(Date.parse(cell))) errors.push(`${fields[ci].name}: invalid date`);
    });
    return { cells, valid: errors.length === 0, errors };
  });

  return { fields, rows };
}

const TYPE_META: Record<FieldType, { icon: React.ElementType; label: string; color: string }> = {
  string: { icon: TextT, label: "Text", color: "primary" },
  number: { icon: Hash, label: "Number", color: "secondary" },
  date: { icon: CalendarBlank, label: "Date", color: "tertiary" },
  email: { icon: EnvelopeSimple, label: "Email", color: "accent" },
};

/* ------------------------------------------------------------------ */
/*  Type Badge                                                         */
/* ------------------------------------------------------------------ */

function TypeBadge({ type }: { type: FieldType }) {
  const meta = TYPE_META[type];
  const Icon = meta.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold", `bg-${meta.color}-100 dark:bg-${meta.color}-900/30 text-${meta.color}-700 dark:text-${meta.color}-300`)}>
      <Icon weight="bold" className="w-3 h-3" />
      {meta.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ImportDirect() {
  const [text, setText] = React.useState("");
  const [format, setFormat] = React.useState<"CSV" | "JSON" | null>(null);
  const [parsed, setParsed] = React.useState<{ fields: DetectedField[]; rows: ParsedRow[] } | null>(null);
  const [showPreview, setShowPreview] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleTextChange = (value: string) => {
    setText(value);
    const trimmed = value.trim();
    if (!trimmed) { setParsed(null); setFormat(null); setShowPreview(false); return; }

    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      setFormat("JSON");
      setParsed(null);
    } else {
      setFormat("CSV");
      const result = parseCSV(trimmed);
      setParsed(result);
      setShowPreview(result.rows.length > 0);
    }
  };

  const handleFileUpload = () => {
    handleTextChange(SAMPLE_CSV);
  };

  const validCount = parsed?.rows.filter((r) => r.valid).length ?? 0;
  const totalCount = parsed?.rows.length ?? 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50/30 to-tertiary-50/20 dark:from-primary-950 dark:via-secondary-950/30 dark:to-tertiary-950/20 flex items-center justify-center p-4">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="w-full max-w-2xl" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <div className="rounded-2xl bg-white/65 dark:bg-primary-900/50 backdrop-blur-xl border border-primary-200/50 dark:border-primary-700/50 shadow-xl shadow-primary-900/5 dark:shadow-primary-950/30 p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-primary-900 dark:text-primary-50">Quick Import</h2>
              <p className="text-sm text-primary-500 dark:text-primary-400 mt-0.5">Paste data or upload a file to get started.</p>
            </div>
            {format && (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold",
                  format === "CSV"
                    ? "bg-tertiary-100 dark:bg-tertiary-900/30 text-tertiary-700 dark:text-tertiary-300"
                    : "bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300",
                )}
                style={{ animation: `scaleIn 0.3s ${SPRING} both` }}
              >
                {format === "CSV" ? <FileCsv weight="duotone" className="w-3.5 h-3.5" /> : <BracketsCurly weight="duotone" className="w-3.5 h-3.5" />}
                {format} detected
              </span>
            )}
          </div>

          {/* Input area */}
          <div className="relative mb-4">
            <textarea
              value={text}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Paste CSV or JSON data here..."
              rows={6}
              aria-label="Paste data for import"
              className="w-full px-4 py-3 rounded-xl bg-primary-50/50 dark:bg-primary-800/30 border border-primary-200/60 dark:border-primary-700/50 text-sm font-mono text-primary-800 dark:text-primary-200 placeholder:text-primary-400 dark:placeholder:text-primary-500 outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50 resize-none transition-all duration-200"
            />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              {text && (
                <button
                  onClick={() => { setText(""); setParsed(null); setFormat(null); setShowPreview(false); }}
                  className="p-1.5 rounded-lg bg-primary-100/80 dark:bg-primary-700/40 hover:bg-primary-200/80 dark:hover:bg-primary-700/60 transition-colors duration-200"
                  aria-label="Clear input"
                >
                  <Trash weight="bold" className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400" />
                </button>
              )}
            </div>
          </div>

          {/* OR divider + file upload */}
          <div className="flex items-center gap-4 mb-5">
            <div className="flex-1 h-px bg-primary-200/60 dark:bg-primary-700/40" />
            <span className="text-xs font-medium text-primary-400 dark:text-primary-500 uppercase tracking-wider">or</span>
            <div className="flex-1 h-px bg-primary-200/60 dark:bg-primary-700/40" />
          </div>

          <button
            onClick={handleFileUpload}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-primary-200/60 dark:border-primary-700/50 bg-primary-50/40 dark:bg-primary-800/20 text-sm font-medium text-primary-600 dark:text-primary-300 hover:bg-primary-100/60 dark:hover:bg-primary-800/40 transition-all duration-200 active:scale-[0.98]"
            aria-label="Upload a file"
          >
            <CloudArrowUp weight="duotone" className="w-5 h-5" />
            Upload a file
            <input ref={inputRef} type="file" className="hidden" accept=".csv,.json" onChange={handleFileUpload} />
          </button>

          {/* Field detection */}
          {parsed && parsed.fields.length > 0 && (
            <div className="mt-6" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
              <p className="text-xs font-semibold text-primary-600 dark:text-primary-300 mb-3 uppercase tracking-wider">Detected fields</p>
              <div className="flex flex-wrap gap-2">
                {parsed.fields.map((f, i) => (
                  <div
                    key={f.name}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary-50/60 dark:bg-primary-800/30 border border-primary-200/50 dark:border-primary-700/40"
                    style={{ animation: `scaleIn 0.3s ${SPRING} ${i * 50}ms both` }}
                  >
                    <span className="text-xs font-medium text-primary-700 dark:text-primary-200">{f.name}</span>
                    <TypeBadge type={f.type} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Preview table */}
          {showPreview && parsed && (
            <div className="mt-6" style={{ animation: `fadeInUp 0.4s ${SPRING} 0.1s both` }}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-primary-600 dark:text-primary-300 uppercase tracking-wider">
                  <Eye weight="bold" className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                  Live preview
                </p>
                <span className="text-xs text-primary-400 dark:text-primary-500">
                  {validCount}/{totalCount} valid
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-primary-200/50 dark:border-primary-700/40">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-primary-100/60 dark:bg-primary-800/40">
                      {parsed.fields.map((f) => (
                        <th key={f.name} className="px-3 py-2 text-left font-semibold text-primary-600 dark:text-primary-300">{f.name}</th>
                      ))}
                      <th className="px-3 py-2 w-8" />
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.rows.map((row, ri) => (
                      <tr
                        key={ri}
                        className={cn(
                          "border-t border-primary-200/30 dark:border-primary-700/30",
                          row.valid ? "bg-white/40 dark:bg-primary-900/20" : "bg-amber-50/40 dark:bg-amber-950/10",
                        )}
                      >
                        {row.cells.map((cell, ci) => (
                          <td
                            key={ci}
                            className={cn(
                              "px-3 py-2 truncate max-w-[140px]",
                              !cell ? "text-primary-300 dark:text-primary-600 italic" : "text-primary-800 dark:text-primary-200",
                              !row.valid && row.errors.some((e) => e.startsWith(parsed.fields[ci]?.name ?? "")) && "text-amber-700 dark:text-amber-400",
                            )}
                          >
                            {cell || "empty"}
                          </td>
                        ))}
                        <td className="px-3 py-2">
                          {row.valid ? (
                            <CheckCircle weight="fill" className="w-4 h-4 text-tertiary-500 dark:text-tertiary-400" />
                          ) : (
                            <span title={row.errors.join("; ")}>
                              <WarningCircle weight="fill" className="w-4 h-4 text-amber-500" />
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Import button */}
          {parsed && parsed.rows.length > 0 && (
            <button
              className="w-full mt-6 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-400 dark:hover:bg-tertiary-500 text-white font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-tertiary-400/50 focus-visible:ring-offset-2 shadow-lg shadow-tertiary-500/20"
              style={{ animation: `fadeInUp 0.4s ${SPRING} 0.2s both` }}
              aria-label={`Import ${validCount} records`}
            >
              <ClipboardText weight="bold" className="w-4.5 h-4.5" />
              Import {validCount} record{validCount !== 1 ? "s" : ""}
              <ArrowRight weight="bold" className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Recent imports */}
        <div className="mt-6" style={{ animation: `fadeInUp 0.5s ${SPRING} 0.3s both` }}>
          <p className="text-xs font-semibold text-primary-500 dark:text-primary-400 mb-3 px-1 uppercase tracking-wider">Recent imports</p>
          <div className="space-y-2">
            {RECENT_IMPORTS.map((ri, i) => (
              <div
                key={ri.id}
                className="flex items-center gap-3 rounded-xl bg-white/50 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/40 dark:border-primary-700/30 px-4 py-3 transition-all duration-200 hover:bg-white/70 dark:hover:bg-primary-800/40"
                style={{ animation: `fadeInUp 0.4s ${SPRING} ${0.4 + i * 80}s both` }}
              >
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", ri.format === "CSV" ? "bg-tertiary-100 dark:bg-tertiary-900/30" : "bg-accent-100 dark:bg-accent-900/30")}>
                  {ri.format === "CSV" ? (
                    <FileCsv weight="duotone" className="w-4 h-4 text-tertiary-600 dark:text-tertiary-400" />
                  ) : (
                    <BracketsCurly weight="duotone" className="w-4 h-4 text-accent-600 dark:text-accent-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-primary-800 dark:text-primary-100 truncate">{ri.name}</p>
                  <p className="text-xs text-primary-400 dark:text-primary-500">{ri.records} records</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-primary-400 dark:text-primary-500">
                  <Clock weight="regular" className="w-3.5 h-3.5" />
                  {ri.date}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
