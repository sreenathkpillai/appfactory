"use client";

import * as React from "react";
import {
  CloudArrowUp,
  FileCsv,
  FileXls,
  FileJs,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  WarningCircle,
  Table,
  MappinSimple,
  Eye,
  Spinner,
  DownloadSimple,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(18px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideInRight{0%{opacity:0;transform:translateX(50px)}100%{opacity:1;transform:translateX(0)}}
@keyframes slideInLeft{0%{opacity:0;transform:translateX(-50px)}100%{opacity:1;transform:translateX(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes progressPulse{0%,100%{opacity:1}50%{opacity:0.7}}
@keyframes barGrow{0%{width:0%}100%{width:var(--bar-width)}}`;

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ColumnMapping {
  source: string;
  destination: string;
}

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const SOURCE_COLS = ["full_name", "email_address", "phone", "company_name", "job_title", "created_at"];
const DEST_FIELDS = ["Name", "Email", "Phone", "Company", "Role", "Date Joined", "— Skip —"];

const PREVIEW_ROWS = [
  ["Ada Lovelace", "ada@example.com", "+1-555-0101", "Analytical Engines Ltd", "Lead Engineer", "2025-11-03"],
  ["Grace Hopper", "grace@example.com", "+1-555-0102", "NavySoft", "Rear Admiral", "2025-11-04"],
  ["Alan Turing", "alan@example.com", "+1-555-0103", "Enigma Corp", "Cryptographer", "2025-11-05"],
  ["Margaret Hamilton", "margaret@example.com", "+1-555-0104", "Apollo Systems", "Director", "2025-11-06"],
  ["Linus Torvalds", "linus@example.com", "+1-555-0105", "OpenKernel", "Maintainer", "2025-11-07"],
];

const VALIDATION_WARNINGS = [
  { row: 2, col: "phone", msg: "Missing country code" },
  { row: 4, col: "email_address", msg: "Duplicate entry detected" },
];

const FORMATS = [
  { label: "CSV", icon: FileCsv, color: "tertiary" },
  { label: "XLSX", icon: FileXls, color: "secondary" },
  { label: "JSON", icon: FileJs, color: "accent" },
] as const;

const STEPS = [
  { label: "Upload", icon: CloudArrowUp },
  { label: "Map Fields", icon: MappinSimple },
  { label: "Preview", icon: Eye },
  { label: "Import", icon: Table },
] as const;

/* ------------------------------------------------------------------ */
/*  Step Indicator                                                     */
/* ------------------------------------------------------------------ */

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2 mb-8" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
      {STEPS.map((s, i) => {
        const Icon = s.icon;
        const active = i === current;
        const done = i < current;
        return (
          <React.Fragment key={s.label}>
            {i > 0 && (
              <div className={cn("h-0.5 flex-1 rounded-full transition-colors duration-500", done ? "bg-tertiary-400 dark:bg-tertiary-500" : "bg-primary-200 dark:bg-primary-700")} />
            )}
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500",
                  active && "bg-tertiary-500 dark:bg-tertiary-400 text-white shadow-lg shadow-tertiary-500/25",
                  done && "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-600 dark:text-tertiary-400",
                  !active && !done && "bg-primary-100 dark:bg-primary-800 text-primary-400 dark:text-primary-500",
                )}
              >
                {done ? <CheckCircle weight="fill" className="w-5 h-5" /> : <Icon weight={active ? "fill" : "regular"} className="w-5 h-5" />}
              </div>
              <span className={cn("text-[11px] font-medium transition-colors duration-300", active ? "text-tertiary-600 dark:text-tertiary-400" : "text-primary-400 dark:text-primary-500")}>
                {s.label}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ImportWizard() {
  const [step, setStep] = React.useState(0);
  const [animKey, setAnimKey] = React.useState(0);
  const [direction, setDirection] = React.useState<"forward" | "back">("forward");
  const [dragOver, setDragOver] = React.useState(false);
  const [fileName, setFileName] = React.useState("");
  const [mappings, setMappings] = React.useState<ColumnMapping[]>(
    SOURCE_COLS.map((s, i) => ({ source: s, destination: DEST_FIELDS[i] ?? DEST_FIELDS[DEST_FIELDS.length - 1] })),
  );
  const [importing, setImporting] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const goNext = () => { setDirection("forward"); setAnimKey((k) => k + 1); setStep((s) => Math.min(s + 1, 3)); };
  const goBack = () => { setDirection("back"); setAnimKey((k) => k + 1); setStep((s) => Math.max(s - 1, 0)); };

  const handleFile = () => { setFileName("contacts-export-2025.csv"); goNext(); };

  const startImport = () => {
    setImporting(true);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 12 + 3;
      if (p >= 100) { clearInterval(iv); setProgress(100); setImporting(false); setDone(true); return; }
      setProgress(Math.min(p, 99));
    }, 180);
  };

  React.useEffect(() => { if (step === 3 && !done && !importing) startImport(); }, [step, done, importing]);

  const slideAnim = direction === "forward" ? "slideInRight" : "slideInLeft";
  const imported = 847;
  const skipped = 12;
  const errors = 3;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50/40 to-tertiary-50/30 dark:from-primary-950 dark:via-secondary-950/40 dark:to-tertiary-950/30 flex items-center justify-center p-4">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="w-full max-w-2xl" style={{ animation: `scaleIn 0.5s ${SPRING} both` }}>
        <StepBar current={step} />

        <div
          key={animKey}
          className="rounded-2xl bg-white/65 dark:bg-primary-900/50 backdrop-blur-xl border border-primary-200/50 dark:border-primary-700/50 shadow-xl shadow-primary-900/5 dark:shadow-primary-950/30 p-8"
          style={{ animation: `${slideAnim} 0.45s ${SPRING} both` }}
        >
          {/* Step 0: Upload */}
          {step === 0 && (
            <div>
              <h2 className="text-xl font-bold text-primary-900 dark:text-primary-50 mb-1">Upload your file</h2>
              <p className="text-sm text-primary-500 dark:text-primary-400 mb-6">
                Drag and drop or browse for a file to import.
              </p>

              <div className="flex gap-2 mb-5">
                {FORMATS.map((f) => {
                  const Icon = f.icon;
                  return (
                    <span
                      key={f.label}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                        `bg-${f.color}-100 dark:bg-${f.color}-900/30 text-${f.color}-700 dark:text-${f.color}-300`,
                      )}
                    >
                      <Icon weight="duotone" className="w-3.5 h-3.5" />
                      {f.label}
                    </span>
                  );
                })}
              </div>

              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(); }}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Drop zone for file upload"
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
                className={cn(
                  "cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-all duration-300",
                  dragOver
                    ? "border-tertiary-400 bg-tertiary-50/50 dark:bg-tertiary-950/20 scale-[1.01]"
                    : "border-primary-300 dark:border-primary-700 bg-primary-50/30 dark:bg-primary-900/20 hover:border-secondary-400 dark:hover:border-secondary-600",
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <input ref={inputRef} type="file" className="hidden" accept=".csv,.xlsx,.json" onChange={handleFile} />
                <CloudArrowUp weight="duotone" className={cn("w-10 h-10 mx-auto mb-3 transition-colors duration-300", dragOver ? "text-tertiary-500" : "text-primary-400 dark:text-primary-500")} />
                <p className="text-sm font-medium text-primary-700 dark:text-primary-200">
                  {dragOver ? "Drop your file here" : "Drag a file here or click to browse"}
                </p>
                <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">CSV, XLSX, or JSON up to 50MB</p>
              </div>
            </div>
          )}

          {/* Step 1: Map Fields */}
          {step === 1 && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-primary-900 dark:text-primary-50 mb-1">Map your fields</h2>
                  <p className="text-sm text-primary-500 dark:text-primary-400">Match source columns to destination fields.</p>
                </div>
                <span className="text-xs font-medium px-3 py-1 rounded-lg bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-300">
                  {fileName}
                </span>
              </div>

              <div className="space-y-3">
                {mappings.map((m, i) => (
                  <div
                    key={m.source}
                    className="flex items-center gap-3 rounded-xl bg-primary-50/60 dark:bg-primary-800/30 border border-primary-200/50 dark:border-primary-700/40 px-4 py-3"
                    style={{ animation: `fadeInUp 0.4s ${SPRING} ${i * 60}ms both` }}
                  >
                    <code className="text-xs font-mono text-primary-700 dark:text-primary-300 bg-primary-100 dark:bg-primary-800 px-2 py-1 rounded-md flex-1 truncate">
                      {m.source}
                    </code>
                    <ArrowRight weight="bold" className="w-4 h-4 text-primary-400 dark:text-primary-500 flex-shrink-0" />
                    <select
                      value={m.destination}
                      onChange={(e) => {
                        const next = [...mappings];
                        next[i] = { ...m, destination: e.target.value };
                        setMappings(next);
                      }}
                      aria-label={`Map ${m.source} to destination field`}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white/70 dark:bg-primary-900/50 border border-primary-200/60 dark:border-primary-700/50 text-sm text-primary-800 dark:text-primary-100 outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50 transition-all duration-200"
                    >
                      {DEST_FIELDS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Preview */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold text-primary-900 dark:text-primary-50 mb-1">Preview your data</h2>
              <p className="text-sm text-primary-500 dark:text-primary-400 mb-5">
                Showing first {PREVIEW_ROWS.length} rows. {VALIDATION_WARNINGS.length} warnings found.
              </p>

              <div className="overflow-x-auto rounded-xl border border-primary-200/50 dark:border-primary-700/40">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-primary-100/60 dark:bg-primary-800/40">
                      <th className="px-3 py-2 text-left font-semibold text-primary-600 dark:text-primary-300 w-8">#</th>
                      {mappings.filter((m) => m.destination !== "— Skip —").map((m) => (
                        <th key={m.destination} className="px-3 py-2 text-left font-semibold text-primary-600 dark:text-primary-300">{m.destination}</th>
                      ))}
                      <th className="px-3 py-2 w-8" />
                    </tr>
                  </thead>
                  <tbody>
                    {PREVIEW_ROWS.map((row, ri) => {
                      const warnings = VALIDATION_WARNINGS.filter((w) => w.row === ri);
                      const hasWarn = warnings.length > 0;
                      return (
                        <tr
                          key={ri}
                          className={cn(
                            "border-t border-primary-200/30 dark:border-primary-700/30 transition-colors duration-200",
                            hasWarn ? "bg-amber-50/50 dark:bg-amber-950/10" : "bg-white/40 dark:bg-primary-900/20",
                          )}
                          style={{ animation: `fadeInUp 0.3s ${SPRING} ${ri * 40}ms both` }}
                        >
                          <td className="px-3 py-2 text-primary-400 dark:text-primary-500 tabular-nums">{ri + 1}</td>
                          {row.filter((_, ci) => mappings[ci]?.destination !== "— Skip —").map((cell, ci) => (
                            <td key={ci} className="px-3 py-2 text-primary-800 dark:text-primary-200 truncate max-w-[140px]">{cell}</td>
                          ))}
                          <td className="px-3 py-2">
                            {hasWarn ? (
                              <span title={warnings[0].msg}>
                                <WarningCircle weight="fill" className="w-4 h-4 text-amber-500" />
                              </span>
                            ) : (
                              <CheckCircle weight="fill" className="w-4 h-4 text-tertiary-500 dark:text-tertiary-400" />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {VALIDATION_WARNINGS.length > 0 && (
                <div className="mt-4 rounded-lg bg-amber-50/60 dark:bg-amber-950/15 border border-amber-200/60 dark:border-amber-800/30 px-4 py-3">
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-300 mb-1">Warnings</p>
                  {VALIDATION_WARNINGS.map((w, i) => (
                    <p key={i} className="text-xs text-amber-600 dark:text-amber-400">
                      Row {w.row + 1}, <code className="font-mono">{w.col}</code>: {w.msg}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Import */}
          {step === 3 && (
            <div className="text-center">
              {!done ? (
                <>
                  <Spinner weight="bold" className="w-10 h-10 mx-auto mb-4 text-tertiary-500 dark:text-tertiary-400 animate-spin" />
                  <h2 className="text-xl font-bold text-primary-900 dark:text-primary-50 mb-2">Importing records...</h2>
                  <div className="w-full h-3 rounded-full bg-primary-200/60 dark:bg-primary-700/40 overflow-hidden mb-3">
                    <div
                      className="h-full rounded-full bg-tertiary-500 dark:bg-tertiary-400 transition-all duration-300"
                      style={{ width: `${progress}%`, transitionTimingFunction: SPRING }}
                    />
                  </div>
                  <p className="text-sm text-primary-500 dark:text-primary-400 tabular-nums">{Math.round(progress)}% complete</p>
                </>
              ) : (
                <div style={{ animation: `scaleIn 0.5s ${SPRING} both` }}>
                  <div className="mx-auto w-16 h-16 rounded-2xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center mb-5">
                    <CheckCircle weight="fill" className="w-9 h-9 text-tertiary-500 dark:text-tertiary-400" />
                  </div>
                  <h2 className="text-xl font-bold text-primary-900 dark:text-primary-50 mb-4">Import complete</h2>

                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                      { label: "Imported", value: imported, color: "tertiary" },
                      { label: "Skipped", value: skipped, color: "secondary" },
                      { label: "Errors", value: errors, color: "accent" },
                    ].map((s) => (
                      <div key={s.label} className={cn("rounded-xl border px-4 py-3", `bg-${s.color}-50/60 dark:bg-${s.color}-950/20 border-${s.color}-200/60 dark:border-${s.color}-800/30`)}>
                        <p className={cn("text-2xl font-bold tabular-nums", `text-${s.color}-700 dark:text-${s.color}-300`)}>{s.value}</p>
                        <p className={cn("text-xs font-medium", `text-${s.color}-500 dark:text-${s.color}-400`)}>{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {errors > 0 && (
                    <button
                      className="inline-flex items-center gap-2 text-sm font-medium text-accent-600 dark:text-accent-400 hover:text-accent-700 dark:hover:text-accent-300 transition-colors duration-200"
                      aria-label="Download error report"
                    >
                      <DownloadSimple weight="bold" className="w-4 h-4" />
                      Download error report ({errors} rows)
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation */}
        {step > 0 && step < 3 && (
          <div className="flex items-center justify-between mt-6 px-1">
            <button
              onClick={goBack}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200 transition-colors duration-200 active:scale-[0.98]"
              aria-label="Go to previous step"
            >
              <ArrowLeft weight="bold" className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-400 dark:hover:bg-tertiary-500 text-white font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-tertiary-400/50 focus-visible:ring-offset-2"
              aria-label="Go to next step"
            >
              {step === 2 ? "Start Import" : "Next"}
              <ArrowRight weight="bold" className="w-4 h-4" />
            </button>
          </div>
        )}

        <p className="text-center mt-6 text-xs text-primary-400 dark:text-primary-500">
          Step {step + 1} of {STEPS.length}
        </p>
      </div>
    </div>
  );
}
