"use client";

import * as React from "react";
import { CloudArrowUp, File, FileImage, FilePdf, X, CheckCircle, WarningCircle, ArrowClockwise } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type FileStatus = "pending" | "uploading" | "complete" | "error";

interface TrackedFile { id: string; file: File; status: FileStatus; progress: number; error?: string }

interface UploadDropzoneProps {
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  onUpload?: (files: File[]) => void;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  return b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;
}

function iconFor(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext)) return FileImage;
  return ext === "pdf" ? FilePdf : File;
}

let uid = 0;
const nid = () => `f-${++uid}-${Date.now()}`;

function simulate(onP: (p: number) => void, onOk: () => void, onErr: (m: string) => void) {
  let p = 0;
  const fail = Math.random() < 0.15;
  const iv = setInterval(() => {
    p += Math.random() * 18 + 5;
    if (fail && p > 60) { clearInterval(iv); onErr("Network error — upload failed"); return; }
    if (p >= 100) { clearInterval(iv); onP(100); onOk(); return; }
    onP(Math.min(p, 99));
  }, 200);
  return () => clearInterval(iv);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function UploadDropzone({ accept, maxSize = 10485760, multiple = true, onUpload }: UploadDropzoneProps) {
  const [dragOver, setDragOver] = React.useState(false);
  const [files, setFiles] = React.useState<TrackedFile[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const cancels = React.useRef<Map<string, () => void>>(new Map());

  React.useEffect(() => () => { cancels.current.forEach((fn) => fn()); }, []);

  const upload = React.useCallback((id: string) => {
    setFiles((p) => p.map((f) => (f.id === id ? { ...f, status: "uploading" as const } : f)));
    const c = simulate(
      (v) => setFiles((p) => p.map((f) => (f.id === id ? { ...f, progress: v } : f))),
      () => setFiles((p) => p.map((f) => (f.id === id ? { ...f, status: "complete" as const, progress: 100 } : f))),
      (m) => setFiles((p) => p.map((f) => (f.id === id ? { ...f, status: "error" as const, error: m } : f))),
    );
    cancels.current.set(id, c);
  }, []);

  const addFiles = React.useCallback((list: FileList | File[]) => {
    const nf: TrackedFile[] = Array.from(list).map((f) => ({
      id: nid(), file: f, progress: 0,
      status: (f.size > maxSize ? "error" : "pending") as FileStatus,
      error: f.size > maxSize ? `Exceeds ${fmtSize(maxSize)} limit` : undefined,
    }));
    setFiles((p) => [...p, ...nf]);
    onUpload?.(nf.filter((f) => !f.error).map((f) => f.file));
    nf.filter((f) => f.status === "pending").forEach((tf) => upload(tf.id));
  }, [maxSize, onUpload, upload]);

  const remove = (id: string) => { cancels.current.get(id)?.(); cancels.current.delete(id); setFiles((p) => p.filter((f) => f.id !== id)); };
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); };

  return (
    <div data-testid="file-upload" className="w-full max-w-2xl mx-auto">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 p-10 text-center ${
          dragOver
            ? "border-tertiary-500 bg-tertiary-50/60 dark:bg-tertiary-950/30 scale-[1.01]"
            : "border-primary-300 dark:border-primary-700 bg-primary-50/40 dark:bg-primary-900/20 hover:border-secondary-400 dark:hover:border-secondary-600"
        }`}
        style={{ animation: `fadeInUp 0.5s ${SPRING} both`, transitionTimingFunction: SPRING }}
      >
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => e.target.files?.length && addFiles(e.target.files)} />
        <div className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-colors duration-300 ${dragOver ? "bg-tertiary-100 dark:bg-tertiary-900/50" : "bg-secondary-100 dark:bg-secondary-900/40"}`}>
          <CloudArrowUp weight="duotone" className={`w-7 h-7 transition-colors duration-300 ${dragOver ? "text-tertiary-600 dark:text-tertiary-400" : "text-secondary-600 dark:text-secondary-400"}`} />
        </div>
        <p className={`text-sm font-medium ${dragOver ? "text-tertiary-700 dark:text-tertiary-300" : "text-primary-700 dark:text-primary-200"}`}>
          {dragOver ? "Drop files here" : "Drag files here or click to browse"}
        </p>
        <p className="text-xs text-primary-500 dark:text-primary-400 mt-1.5">
          {accept ? `Accepted: ${accept}` : "All file types"} &middot; Max {fmtSize(maxSize)}
        </p>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((tf, i) => {
            const Icon = iconFor(tf.file.name);
            const err = tf.status === "error";
            const done = tf.status === "complete";
            const colorKey = err ? "warning" : done ? "tertiary" : "secondary";

            return (
              <div
                key={tf.id}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-all duration-200 ${
                  err ? "bg-warning-50/60 dark:bg-warning-950/20 border-warning-200 dark:border-warning-800/40" : "bg-primary-50/60 dark:bg-primary-900/30 border-primary-200/60 dark:border-primary-800/40"
                }`}
                style={{ animation: `scaleIn 0.35s ${SPRING} ${i * 60}ms both` }}
              >
                <div className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center bg-${colorKey}-100 dark:bg-${colorKey}-900/40`}>
                  <Icon weight="duotone" className={`w-4.5 h-4.5 text-${colorKey}-600 dark:text-${colorKey}-400`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-primary-800 dark:text-primary-100 truncate">{tf.file.name}</span>
                    <span className="flex-shrink-0 text-[10px] text-primary-400 dark:text-primary-500">{fmtSize(tf.file.size)}</span>
                  </div>
                  {(tf.status === "uploading" || done) && (
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-primary-200/60 dark:bg-primary-700/40 overflow-hidden">
                      <div className="h-full rounded-full bg-tertiary-500 transition-all duration-300" style={{ width: `${tf.progress}%`, transitionTimingFunction: SPRING }} />
                    </div>
                  )}
                  {err && <p className="text-[11px] text-warning-600 dark:text-warning-400 mt-1">{tf.error}</p>}
                </div>
                <div className="flex-shrink-0 flex items-center gap-1.5">
                  {done && <CheckCircle weight="fill" className="w-5 h-5 text-tertiary-500" />}
                  {err && (
                    <>
                      <WarningCircle weight="fill" className="w-5 h-5 text-warning-500" />
                      <button onClick={() => upload(tf.id)} className="p-1 rounded-md hover:bg-warning-100 dark:hover:bg-warning-900/30 transition-colors" aria-label="Retry upload">
                        <ArrowClockwise weight="bold" className="w-3.5 h-3.5 text-warning-600 dark:text-warning-400" />
                      </button>
                    </>
                  )}
                  {tf.status === "uploading" && <span className="text-[10px] font-medium text-tertiary-600 dark:text-tertiary-400 tabular-nums w-8 text-right">{Math.round(tf.progress)}%</span>}
                  <button onClick={() => remove(tf.id)} className="p-1 rounded-md hover:bg-primary-200/60 dark:hover:bg-primary-700/40 transition-colors" aria-label="Remove file">
                    <X weight="bold" className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
