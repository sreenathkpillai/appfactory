"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type FileInputProps = {
  id: string;
  label: string;
  error?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles?: (files: File[]) => void;
};

const FileInput = React.forwardRef<HTMLInputElement, FileInputProps>(
  ({ id, label, error, accept, multiple, disabled, onFiles }, ref) => {
    const errorId = `${id}-error`;
    const innerRef = React.useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = React.useState(false);
    const [fileNames, setFileNames] = React.useState<string[]>([]);

    React.useImperativeHandle(ref, () => innerRef.current!);

    const handleFiles = (files: FileList | null) => {
      if (!files) return;
      const arr = Array.from(files);
      setFileNames(arr.map((f) => f.name));
      onFiles?.(arr);
    };

    const onDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (disabled) return;
      handleFiles(e.dataTransfer.files);
    };

    return (
      <div className="flex flex-col gap-1.5">
        <label className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          data-testid="file-input"
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => !disabled && innerRef.current?.click()}
          className={cn(
            "flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6",
            "bg-primary-50 dark:bg-primary-900",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            dragging
              ? "border-tertiary-500 bg-tertiary-50 ring-2 ring-tertiary-500/30 dark:bg-tertiary-950"
              : error
                ? "border-error-500 ring-2 ring-error-500/30"
                : "border-primary-200 dark:border-primary-700 hover:border-primary-400 dark:hover:border-primary-500",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        >
          <svg className="h-8 w-8 text-primary-400 dark:text-primary-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          {fileNames.length > 0 ? (
            <p className="text-sm text-primary-700 dark:text-primary-300">{fileNames.join(", ")}</p>
          ) : (
            <>
              <p className="text-sm text-primary-600 dark:text-primary-400">Drop files here or click to browse</p>
              <p className="text-xs text-primary-400 dark:text-primary-500">
                {accept ? `Accepted: ${accept}` : "Any file type"}
              </p>
            </>
          )}
          <input
            ref={innerRef}
            id={id}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

FileInput.displayName = "FileInput";

export default FileInput;
export { type FileInputProps };
