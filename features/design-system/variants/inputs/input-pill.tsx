import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, id, label, error, helperText, disabled, ...props }, ref) => {
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;
    const describedBy =
      [error ? errorId : undefined, helperText && !error ? helperId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={id}
          className={cn(
            "text-sm font-medium pl-5",
            error
              ? "text-error-600 dark:text-error-400"
              : "text-primary-700 dark:text-primary-300",
          )}
        >
          {label}
        </label>

        <input
          ref={ref}
          id={id}
          data-testid="input"
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={cn(
            "w-full rounded-full px-5 py-2.5 text-sm border-none",
            "bg-primary-50 dark:bg-primary-900",
            "text-primary-900 dark:text-primary-100",
            "placeholder:text-primary-400 dark:placeholder:text-primary-500",
            "outline-none",
            "transition-[box-shadow] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "ring-2 ring-error-500/30"
              : "focus:ring-2 focus:ring-primary-500/30",
            disabled &&
              "opacity-60 cursor-not-allowed bg-primary-100 dark:bg-primary-800",
            className,
          )}
          {...props}
        />

        {error && (
          <p
            id={errorId}
            className="text-xs text-error-600 dark:text-error-400 pl-5"
          >
            {error}
          </p>
        )}

        {helperText && !error && (
          <p
            id={helperId}
            className="text-xs text-primary-400 dark:text-primary-500 pl-5"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "InputPill";

export default Input;
export { type InputProps };
