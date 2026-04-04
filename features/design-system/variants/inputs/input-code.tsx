import * as React from "react";
import { cn } from "@/lib/utils";

type CodeInputProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  id: string;
  label: string;
  error?: string;
  lineNumbers?: boolean;
};

const CodeInput = React.forwardRef<HTMLTextAreaElement, CodeInputProps>(
  ({ className, id, label, error, disabled, lineNumbers = true, value, defaultValue, onChange, rows = 8, ...props }, ref) => {
    const errorId = `${id}-error`;
    const [content, setContent] = React.useState(String(value ?? defaultValue ?? ""));

    React.useEffect(() => {
      if (value !== undefined) setContent(String(value));
    }, [value]);

    const lineCount = Math.max(content.split("\n").length, Number(rows));
    const lines = Array.from({ length: lineCount }, (_, i) => i + 1);

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          data-testid="code-input"
          className={cn(
            "flex overflow-hidden rounded-lg border",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "border-error-500 ring-2 ring-error-500/30"
              : "border-primary-200 dark:border-primary-700 focus-within:border-primary-400 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/30",
            disabled && "opacity-60",
          )}
        >
          {lineNumbers && (
            <div className="flex flex-col border-r border-primary-200 bg-primary-100 px-2 py-2 text-right font-mono text-xs leading-6 text-primary-400 select-none dark:border-primary-700 dark:bg-primary-800 dark:text-primary-500">
              {lines.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </div>
          )}
          <textarea
            ref={ref}
            id={id}
            disabled={disabled}
            rows={rows}
            value={content}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            spellCheck={false}
            onChange={(e) => {
              setContent(e.target.value);
              onChange?.(e);
            }}
            className={cn(
              "w-full flex-1 resize-none bg-primary-50 px-3 py-2 font-mono text-sm leading-6 dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100",
              "placeholder:text-primary-400 dark:placeholder:text-primary-500",
              "outline-none",
              disabled && "cursor-not-allowed",
              className,
            )}
            {...props}
          />
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

CodeInput.displayName = "CodeInput";

export default CodeInput;
export { type CodeInputProps };
