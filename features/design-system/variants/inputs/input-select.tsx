import * as React from "react";
import { cn } from "@/lib/utils";

type SelectOption = { value: string; label: string };

type SelectProps = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "id"
> & {
  id: string;
  label: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
};

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    { className, id, label, error, options, placeholder, disabled, ...props },
    ref,
  ) => {
    const errorId = `${id}-error`;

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

        <div className="relative">
          <select
            ref={ref}
            id={id}
            data-testid="select"
            disabled={disabled}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            className={cn(
              "w-full appearance-none rounded-lg border px-3 py-2 pr-10 text-sm",
              "bg-white dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100",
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
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <svg
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-400 dark:text-primary-500"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 8.25l-7.5 7.5-7.5-7.5"
            />
          </svg>
        </div>

        {error && (
          <p id={errorId} className="text-xs text-error-600 dark:text-error-400">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";

export default Select;
export { type SelectProps, type SelectOption };
