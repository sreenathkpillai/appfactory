import * as React from "react";
import { cn } from "@/lib/utils";

type TimeInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  error?: string;
};

const TimeInput = React.forwardRef<HTMLInputElement, TimeInputProps>(
  ({ className, id, label, error, disabled, ...props }, ref) => {
    const errorId = `${id}-error`;

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-400 dark:text-primary-500"
            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <input
            ref={ref}
            id={id}
            data-testid="time-input"
            type="time"
            disabled={disabled}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            className={cn(
              "w-full rounded-lg border py-2 pl-10 pr-3 text-sm",
              "bg-primary-50 dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100",
              "outline-none transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
              error
                ? "border-error-500 ring-2 ring-error-500/30"
                : "border-primary-200 dark:border-primary-700 focus:border-primary-400 dark:focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30",
              disabled && "opacity-60 cursor-not-allowed bg-primary-50 dark:bg-primary-800",
              "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:hover:opacity-100",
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

TimeInput.displayName = "TimeInput";

export default TimeInput;
export { type TimeInputProps };
