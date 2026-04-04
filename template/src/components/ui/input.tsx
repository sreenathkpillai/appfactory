"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputStandardProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Label text displayed above the input */
  label?: string;
  /** Error message displayed below the input */
  error?: string;
}

/**
 * Standard Input
 *
 * A conventional input with label above and error message below.
 * Clean, accessible, and predictable — the workhorse form input.
 *
 * Uses forwardRef for integration with form libraries (react-hook-form, etc.)
 */
const InputStandard = forwardRef<HTMLInputElement, InputStandardProps>(
  ({ className, label, error, id, type = "text", ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="space-y-1.5" data-testid="input">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-text-primary"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={cn(
            "w-full rounded-lg border bg-surface px-3 py-2 text-sm text-text-primary",
            "placeholder:text-text-tertiary",
            "focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500",
            "transition-colors duration-200",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error
              ? "border-error focus:ring-error/50 focus:border-error"
              : "border-border",
            className
          )}
          {...props}
        />
        {error && (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="text-xs text-error"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
InputStandard.displayName = "InputStandard";

export { InputStandard };
export type { InputStandardProps };
