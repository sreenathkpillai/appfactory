"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputFloatingProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Label text that floats above the input on focus/fill */
  label: string;
  /** Error message displayed below the input */
  error?: string;
}

/**
 * Floating Label Input
 *
 * An input where the label sits inside the field and animates upward
 * when the input is focused or has a value. Compact and modern.
 *
 * Uses forwardRef for integration with form libraries (react-hook-form, etc.)
 */
const InputFloating = forwardRef<HTMLInputElement, InputFloatingProps>(
  ({ className, label, error, id, type = "text", value, defaultValue, onFocus, onBlur, ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(
      () => !!(value ?? defaultValue)
    );

    const isFloating = isFocused || hasValue;

    function handleFocus(e: React.FocusEvent<HTMLInputElement>) {
      setIsFocused(true);
      onFocus?.(e);
    }

    function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
      setIsFocused(false);
      setHasValue(!!e.target.value);
      onBlur?.(e);
    }

    return (
      <div className="space-y-1.5" data-testid="input">
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={type}
            value={value}
            defaultValue={defaultValue}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={cn(
              "peer w-full rounded-lg border bg-surface px-3 pt-5 pb-1.5 text-sm text-text-primary",
              "placeholder-transparent",
              "focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500",
              "transition-colors duration-200",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              error
                ? "border-error focus:ring-error/50 focus:border-error"
                : "border-border",
              className
            )}
            placeholder={label}
            {...props}
          />
          <label
            htmlFor={inputId}
            className={cn(
              "absolute left-3 transition-all duration-200 pointer-events-none",
              isFloating
                ? "top-1.5 text-xs font-medium text-primary-500"
                : "top-1/2 -translate-y-1/2 text-sm text-text-tertiary",
              error && isFloating && "text-error"
            )}
          >
            {label}
          </label>
        </div>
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
InputFloating.displayName = "InputFloating";

export { InputFloating };
export type { InputFloatingProps };
