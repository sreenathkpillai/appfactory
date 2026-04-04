import * as React from "react";
import { cn } from "@/lib/utils";

type TextareaProps = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "id"
> & {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
};

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      id,
      label,
      error,
      helperText,
      maxLength,
      disabled,
      value,
      defaultValue,
      ...props
    },
    ref,
  ) => {
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;
    const describedBy =
      [error ? errorId : undefined, helperText && !error ? helperId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;

    const currentLength =
      value !== undefined ? String(value).length : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={id}
          className={cn(
            "text-sm font-medium",
            error
              ? "text-error-600 dark:text-error-400"
              : "text-primary-700 dark:text-primary-300",
          )}
        >
          {label}
        </label>

        <textarea
          ref={ref}
          id={id}
          data-testid="textarea"
          disabled={disabled}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          rows={3}
          className={cn(
            "w-full rounded-lg border px-3 py-2 text-sm resize-none",
            "min-h-[5rem] [field-sizing:content]",
            "bg-white dark:bg-primary-900",
            "text-primary-900 dark:text-primary-100",
            "placeholder:text-primary-400 dark:placeholder:text-primary-500",
            "outline-none",
            "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "border-error-500 ring-2 ring-error-500/30 dark:border-error-500"
              : "border-primary-200 dark:border-primary-700 focus:border-primary-400 dark:focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30",
            disabled &&
              "opacity-60 cursor-not-allowed bg-primary-50 dark:bg-primary-800",
            className,
          )}
          {...props}
        />

        <div className="flex items-center justify-between">
          <div>
            {error && (
              <p
                id={errorId}
                className="text-xs text-error-600 dark:text-error-400"
              >
                {error}
              </p>
            )}
            {helperText && !error && (
              <p
                id={helperId}
                className="text-xs text-primary-400 dark:text-primary-500"
              >
                {helperText}
              </p>
            )}
          </div>

          {maxLength !== undefined && currentLength !== undefined && (
            <span className="text-xs text-primary-400 dark:text-primary-500 tabular-nums">
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
      </div>
    );
  },
);

Textarea.displayName = "Textarea";

export default Textarea;
export { type TextareaProps };
