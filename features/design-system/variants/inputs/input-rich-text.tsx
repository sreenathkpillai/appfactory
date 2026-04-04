"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type RichTextInputProps = {
  id: string;
  label: string;
  error?: string;
  value?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

const ToolbarButton = ({ active, disabled, onClick, label, children }: {
  active?: boolean; disabled?: boolean; onClick: () => void; label: string; children: React.ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={active}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      "flex h-7 w-7 items-center justify-center rounded text-sm",
      "transition-colors duration-150",
      active
        ? "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900 dark:text-tertiary-300"
        : "text-primary-500 hover:bg-primary-100 dark:text-primary-400 dark:hover:bg-primary-800",
      disabled && "opacity-50 cursor-not-allowed",
    )}
  >
    {children}
  </button>
);

const RichTextInput = React.forwardRef<HTMLDivElement, RichTextInputProps>(
  ({ id, label, error, value, onChange, placeholder = "Start typing...", disabled }, ref) => {
    const errorId = `${id}-error`;
    const editorRef = React.useRef<HTMLDivElement>(null);
    const [formats, setFormats] = React.useState({ bold: false, italic: false, underline: false });

    const exec = (cmd: string) => {
      if (disabled) return;
      document.execCommand(cmd, false);
      editorRef.current?.focus();
      updateFormats();
    };

    const updateFormats = () => {
      setFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
      });
    };

    const handleInput = () => {
      onChange?.(editorRef.current?.innerHTML ?? "");
      updateFormats();
    };

    React.useEffect(() => {
      if (editorRef.current && value !== undefined && editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value;
      }
    }, [value]);

    return (
      <div ref={ref} className="flex flex-col gap-1.5">
        <label className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          data-testid="rich-text-input"
          className={cn(
            "overflow-hidden rounded-lg border",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "border-error-500 ring-2 ring-error-500/30"
              : "border-primary-200 dark:border-primary-700 focus-within:border-primary-400 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/30",
            disabled && "opacity-60",
          )}
        >
          <div className="flex gap-0.5 border-b border-primary-200 bg-primary-100 px-2 py-1 dark:border-primary-700 dark:bg-primary-800">
            <ToolbarButton active={formats.bold} disabled={disabled} onClick={() => exec("bold")} label="Bold">
              <strong>B</strong>
            </ToolbarButton>
            <ToolbarButton active={formats.italic} disabled={disabled} onClick={() => exec("italic")} label="Italic">
              <em>I</em>
            </ToolbarButton>
            <ToolbarButton active={formats.underline} disabled={disabled} onClick={() => exec("underline")} label="Underline">
              <u>U</u>
            </ToolbarButton>
          </div>
          <div
            ref={editorRef}
            id={id}
            contentEditable={!disabled}
            role="textbox"
            aria-multiline="true"
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            aria-placeholder={placeholder}
            onInput={handleInput}
            onSelect={updateFormats}
            className={cn(
              "min-h-[100px] px-3 py-2 text-sm outline-none",
              "bg-primary-50 dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100",
              "empty:before:content-[attr(aria-placeholder)] empty:before:text-primary-400 empty:before:dark:text-primary-500",
              disabled && "cursor-not-allowed",
            )}
          />
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

RichTextInput.displayName = "RichTextInput";

export default RichTextInput;
export { type RichTextInputProps };
