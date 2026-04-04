"use client";

import * as React from "react";
import {
  CloudArrowUp,
  File,
  FileImage,
  FilePdf,
  X,
  CheckCircle,
  WarningCircle,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type FileStatus = "pending" | "uploading" | "complete" | "error";

interface TrackedFile {
  id: string;
  file: File;
  status: FileStatus;
  progress: number;
  error?: string;
}

interface UploadCompactProps {
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  label?: string;
  onUpload?: (files: File[]) => void;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes chipIn{0%{opacity:0;transform:scale(0.85) translateY(6px)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes progressSlide{0%{transform:translateX(-100%)}100%{transform:translateX(0)}}`;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext)) return FileImage;
  if (ext === "pdf") return FilePdf;
  return File;
}

let uid = 0;
function nextId() {
  uid += 1;
  return `compact-${uid}-${Date.now()}`;
}

/* ------------------------------------------------------------------ */
/*  Simulated upload                                                   */
/* ------------------------------------------------------------------ */

function simulateUpload(
  onProgress: (p: number) => void,
  onComplete: () => void,
  onError: (msg: string) => void,
) {
  let progress = 0;
  const shouldFail = Math.random() < 0.1;
  const iv = setInterval(() => {
    progress += Math.random() * 22 + 8;
    if (shouldFail && progress > 55) {
      clearInterval(iv);
      onError("Upload failed");
      return;
    }
    if (progress >= 100) {
      clearInterval(iv);
      onProgress(100);
      onComplete();
      return;
    }
    onProgress(Math.min(progress, 99));
  }, 180);
  return () => clearInterval(iv);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function UploadCompact({
  accept,
  maxSize = 10 * 1024 * 1024,
  multiple = true,
  label = "Choose file",
  onUpload,
}: UploadCompactProps) {
  const [files, setFiles] = React.useState<TrackedFile[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const cleanups = React.useRef<Map<string, () => void>>(new Map());

  React.useEffect(() => {
    return () => {
      cleanups.current.forEach((fn) => fn());
    };
  }, []);

  const startUpload = React.useCallback(
    (tf: TrackedFile) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === tf.id ? { ...f, status: "uploading" } : f)),
      );
      const cancel = simulateUpload(
        (p) => setFiles((prev) => prev.map((f) => (f.id === tf.id ? { ...f, progress: p } : f))),
        () => setFiles((prev) => prev.map((f) => (f.id === tf.id ? { ...f, status: "complete", progress: 100 } : f))),
        (msg) => setFiles((prev) => prev.map((f) => (f.id === tf.id ? { ...f, status: "error", error: msg } : f))),
      );
      cleanups.current.set(tf.id, cancel);
    },
    [],
  );

  const addFiles = React.useCallback(
    (incoming: FileList | File[]) => {
      const newFiles: TrackedFile[] = Array.from(incoming).map((f) => ({
        id: nextId(),
        file: f,
        status: (f.size > maxSize ? "error" : "pending") as FileStatus,
        progress: 0,
        error: f.size > maxSize ? `Exceeds ${formatSize(maxSize)}` : undefined,
      }));
      setFiles((prev) => [...prev, ...newFiles]);
      onUpload?.(newFiles.filter((f) => f.status !== "error").map((f) => f.file));
      newFiles.filter((f) => f.status === "pending").forEach((tf) => startUpload(tf));
    },
    [maxSize, onUpload, startUpload],
  );

  const remove = (id: string) => {
    cleanups.current.get(id)?.();
    cleanups.current.delete(id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div data-testid="file-upload" className="w-full max-w-md">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Upload button row */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
            bg-tertiary-500/10 text-tertiary-700 dark:text-tertiary-300
            hover:bg-tertiary-500/20 active:scale-[0.97]
            border border-tertiary-200 dark:border-tertiary-800/50
            transition-all duration-200 [transition-timing-function:${SPRING}]`}
        >
          <CloudArrowUp weight="duotone" className="w-4.5 h-4.5" />
          {label}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => e.target.files?.length && addFiles(e.target.files)}
        />
        {files.length > 0 && (
          <span className="text-xs text-primary-500 dark:text-primary-400">
            {files.length} file{files.length !== 1 && "s"}
          </span>
        )}
      </div>

      {/* File chips */}
      {files.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {files.map((tf, i) => {
            const Icon = fileIcon(tf.file.name);
            const isError = tf.status === "error";
            const isDone = tf.status === "complete";
            const isUploading = tf.status === "uploading";

            return (
              <div
                key={tf.id}
                className={`relative group inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-lg text-xs font-medium
                  border transition-all duration-200 [transition-timing-function:${SPRING}]
                  ${isError
                    ? "bg-warning-50/80 dark:bg-warning-950/30 border-warning-200 dark:border-warning-800/50 text-warning-700 dark:text-warning-300"
                    : isDone
                      ? "bg-tertiary-50/80 dark:bg-tertiary-950/30 border-tertiary-200 dark:border-tertiary-800/50 text-tertiary-700 dark:text-tertiary-300"
                      : "bg-primary-50/80 dark:bg-primary-900/30 border-primary-200/60 dark:border-primary-800/50 text-primary-700 dark:text-primary-200"
                  }`}
                style={{ animation: `chipIn 0.35s ${SPRING} ${i * 50}ms both` }}
              >
                {/* File icon */}
                {isError ? (
                  <WarningCircle weight="fill" className="w-3.5 h-3.5 flex-shrink-0" />
                ) : isDone ? (
                  <CheckCircle weight="fill" className="w-3.5 h-3.5 flex-shrink-0" />
                ) : (
                  <Icon weight="duotone" className="w-3.5 h-3.5 flex-shrink-0" />
                )}

                {/* Name + size */}
                <span className="max-w-[120px] truncate">{tf.file.name}</span>
                <span className="text-[10px] opacity-60">{formatSize(tf.file.size)}</span>

                {/* Remove button */}
                <button
                  onClick={() => remove(tf.id)}
                  className="p-0.5 rounded hover:bg-primary-200/60 dark:hover:bg-primary-700/40 transition-colors ml-0.5"
                  aria-label={`Remove ${tf.file.name}`}
                >
                  <X weight="bold" className="w-3 h-3" />
                </button>

                {/* Thin progress bar */}
                {isUploading && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] rounded-b-lg overflow-hidden bg-primary-200/40 dark:bg-primary-700/30">
                    <div
                      className={`h-full bg-tertiary-500 transition-all duration-200 [transition-timing-function:${SPRING}]`}
                      style={{ width: `${tf.progress}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
