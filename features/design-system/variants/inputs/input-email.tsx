import * as React from "react";
import { cn } from "@/lib/utils";

type EmailInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
};

const EmailInput = React.forwardRef<HTMLInputElement, EmailInputProps>(
  ({ className, id, label, error, helperText, disabled, ...props }, ref) => {
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;
    const describedBy = [error ? errorId : undefined, helperText && !error ? helperId : undefined].filter(Boolean).join(" ") || undefined;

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
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zm0 0c0 1.657 1.007 3 2.25 3S21 13.657 21 12a9 9 0 10-2.636 6.364M16.5 12V8.25" />
          </svg>
          <input
            ref={ref}
            id={id}
            data-testid="email-input"
            type="email"
            disabled={disabled}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            placeholder="you@example.com"
            className={cn(
              "w-full rounded-lg border py-2 pl-10 pr-3 text-sm",
              "bg-primary-50 dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100",
              "placeholder:text-primary-400 dark:placeholder:text-primary-500",
              "outline-none transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
              error
                ? "border-error-500 ring-2 ring-error-500/30"
                : "border-primary-200 dark:border-primary-700 focus:border-primary-400 dark:focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30",
              disabled && "opacity-60 cursor-not-allowed bg-primary-50 dark:bg-primary-800",
              className,
            )}
            {...props}
          />
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
        {helperText && !error && <p id={helperId} className="text-xs text-primary-400 dark:text-primary-500">{helperText}</p>}
      </div>
    );
  },
);

EmailInput.displayName = "EmailInput";

export default EmailInput;
export { type EmailInputProps };
