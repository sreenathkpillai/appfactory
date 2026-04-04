"use client";

import * as React from "react";
import { CloudArrowUp, X, CheckCircle, WarningCircle, Plus, DotsSixVertical } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type FileStatus = "pending" | "uploading" | "complete" | "error";

interface TrackedImage { id: string; file: File; preview: string; status: FileStatus; progress: number; error?: string }

interface UploadGalleryProps { accept?: string; maxSize?: number; onUpload?: (files: File[]) => void }

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes thumbIn{0%{opacity:0;transform:scale(0.88)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  return b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;
}

let uid = 0;
const nid = () => `g-${++uid}-${Date.now()}`;

function simulate(onP: (p: number) => void, onOk: () => void, onErr: (m: string) => void) {
  let p = 0;
  const fail = Math.random() < 0.1;
  const iv = setInterval(() => {
    p += Math.random() * 15 + 6;
    if (fail && p > 50) { clearInterval(iv); onErr("Upload failed"); return; }
    if (p >= 100) { clearInterval(iv); onP(100); onOk(); return; }
    onP(Math.min(p, 99));
  }, 220);
  return () => clearInterval(iv);
}

/* ------------------------------------------------------------------ */
/*  Circular progress ring                                             */
/* ------------------------------------------------------------------ */

function ProgressRing({ progress, size = 40 }: { progress: number; size?: number }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="drop-shadow-md">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={3} className="text-primary-50/30" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={circ - (progress / 100) * circ}
        className="text-tertiary-400 transition-all duration-300"
        style={{ transitionTimingFunction: SPRING, transform: "rotate(-90deg)", transformOrigin: "center" }} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="fill-primary-50 text-[9px] font-bold">{Math.round(progress)}%</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function UploadGallery({ accept = "image/*", maxSize = 10485760, onUpload }: UploadGalleryProps) {
  const [dragOver, setDragOver] = React.useState(false);
  const [images, setImages] = React.useState<TrackedImage[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const addMoreRef = React.useRef<HTMLInputElement>(null);
  const cancels = React.useRef<Map<string, () => void>>(new Map());

  React.useEffect(() => () => { cancels.current.forEach((fn) => fn()); }, []);

  const startUpload = React.useCallback((id: string) => {
    setImages((p) => p.map((f) => (f.id === id ? { ...f, status: "uploading" as const } : f)));
    const c = simulate(
      (v) => setImages((p) => p.map((f) => (f.id === id ? { ...f, progress: v } : f))),
      () => setImages((p) => p.map((f) => (f.id === id ? { ...f, status: "complete" as const, progress: 100 } : f))),
      (m) => setImages((p) => p.map((f) => (f.id === id ? { ...f, status: "error" as const, error: m } : f))),
    );
    cancels.current.set(id, c);
  }, []);

  const addFiles = React.useCallback((list: FileList | File[]) => {
    const ni: TrackedImage[] = Array.from(list).filter((f) => f.type.startsWith("image/")).map((f) => ({
      id: nid(), file: f, preview: URL.createObjectURL(f), progress: 0,
      status: (f.size > maxSize ? "error" : "pending") as FileStatus,
      error: f.size > maxSize ? `Exceeds ${fmtSize(maxSize)}` : undefined,
    }));
    setImages((p) => [...p, ...ni]);
    onUpload?.(ni.filter((f) => !f.error).map((f) => f.file));
    ni.filter((f) => f.status === "pending").forEach((tf) => startUpload(tf.id));
  }, [maxSize, onUpload, startUpload]);

  const remove = (id: string) => {
    cancels.current.get(id)?.(); cancels.current.delete(id);
    setImages((p) => { const t = p.find((f) => f.id === id); if (t) URL.revokeObjectURL(t.preview); return p.filter((f) => f.id !== id); });
  };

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
        className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 p-8 text-center ${
          dragOver
            ? "border-tertiary-500 bg-tertiary-50/60 dark:bg-tertiary-950/30 scale-[1.01]"
            : "border-primary-300 dark:border-primary-700 bg-primary-50/40 dark:bg-primary-900/20 hover:border-secondary-400 dark:hover:border-secondary-600"
        }`}
        style={{ animation: `fadeInUp 0.5s ${SPRING} both`, transitionTimingFunction: SPRING }}
      >
        <input ref={inputRef} type="file" accept={accept} multiple className="hidden" onChange={(e) => e.target.files?.length && addFiles(e.target.files)} />
        <CloudArrowUp weight="duotone" className={`w-8 h-8 mx-auto mb-2 transition-colors duration-300 ${dragOver ? "text-tertiary-600 dark:text-tertiary-400" : "text-secondary-500 dark:text-secondary-400"}`} />
        <p className={`text-sm font-medium ${dragOver ? "text-tertiary-700 dark:text-tertiary-300" : "text-primary-700 dark:text-primary-200"}`}>
          {dragOver ? "Drop images here" : "Drag images here or click to browse"}
        </p>
        <p className="text-xs text-primary-500 dark:text-primary-400 mt-1">Images only &middot; Max {fmtSize(maxSize)}</p>
      </div>

      {/* Thumbnail grid */}
      {images.length > 0 && (
        <div className="mt-5 grid grid-cols-3 sm:grid-cols-4 gap-3" style={{ animation: `fadeInUp 0.4s ${SPRING} 100ms both` }}>
          {images.map((img, i) => {
            const uploading = img.status === "uploading";
            const done = img.status === "complete";
            const err = img.status === "error";
            const borderColor = err ? "border-warning-300 dark:border-warning-700" : done ? "border-tertiary-200 dark:border-tertiary-800/50" : "border-primary-200 dark:border-primary-800/50";

            return (
              <div key={img.id} className={`group relative aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 ${borderColor}`}
                style={{ animation: `thumbIn 0.4s ${SPRING} ${i * 70}ms both`, transitionTimingFunction: SPRING }}>
                <img src={img.preview} alt={img.file.name} className="w-full h-full object-cover" />
                {/* Drag handle hint */}
                <div className="absolute top-1.5 left-1.5 opacity-0 group-hover:opacity-70 transition-opacity duration-200">
                  <DotsSixVertical weight="bold" className="w-4 h-4 text-primary-50 drop-shadow-md" />
                </div>
                {/* Progress overlay */}
                {uploading && (
                  <div className="absolute inset-0 bg-primary-950/50 flex items-center justify-center">
                    <ProgressRing progress={img.progress} />
                  </div>
                )}
                {/* Done badge */}
                {done && <div className="absolute top-1.5 right-1.5"><CheckCircle weight="fill" className="w-5 h-5 text-tertiary-400 drop-shadow-md" /></div>}
                {/* Error overlay */}
                {err && (
                  <div className="absolute inset-0 bg-warning-950/40 flex flex-col items-center justify-center gap-1">
                    <WarningCircle weight="fill" className="w-6 h-6 text-warning-400" />
                    <span className="text-[10px] text-warning-200 font-medium">{img.error}</span>
                  </div>
                )}
                {/* Hover delete overlay */}
                <div className="absolute inset-0 bg-primary-950/0 group-hover:bg-primary-950/40 transition-colors duration-200 flex items-center justify-center">
                  <button onClick={(e) => { e.stopPropagation(); remove(img.id); }} className="opacity-0 group-hover:opacity-100 p-2 rounded-full bg-primary-950/60 hover:bg-primary-950/80 transition-all duration-200 backdrop-blur-sm" aria-label={`Remove ${img.file.name}`}>
                    <X weight="bold" className="w-4 h-4 text-primary-50" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Add more tile */}
          <button onClick={() => addMoreRef.current?.click()} className="aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 border-primary-300 dark:border-primary-700 bg-primary-50/40 dark:bg-primary-900/20 hover:border-tertiary-400 dark:hover:border-tertiary-600 hover:bg-tertiary-50/40 dark:hover:bg-tertiary-950/20 transition-all duration-200 active:scale-[0.97]"
            style={{ transitionTimingFunction: SPRING }}>
            <Plus weight="bold" className="w-5 h-5 text-primary-400 dark:text-primary-500" />
            <span className="text-[10px] font-medium text-primary-500 dark:text-primary-400">Add more</span>
            <input ref={addMoreRef} type="file" accept={accept} multiple className="hidden" onChange={(e) => e.target.files?.length && addFiles(e.target.files)} />
          </button>
        </div>
      )}
    </div>
  );
}
