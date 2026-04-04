import * as React from "react";
import { cn } from "@/lib/utils";

type DateInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  error?: string;
};

const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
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
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          <input
            ref={ref}
            id={id}
            data-testid="date-input"
            type="date"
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

DateInput.displayName = "DateInput";

export default DateInput;
export { type DateInputProps };
