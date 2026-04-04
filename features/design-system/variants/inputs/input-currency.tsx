import * as React from "react";
import { cn } from "@/lib/utils";

type CurrencyInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  error?: string;
  symbol?: string;
  currency?: string;
};

const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ className, id, label, error, disabled, symbol = "$", currency = "USD", ...props }, ref) => {
    const errorId = `${id}-error`;

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          data-testid="currency-input"
          className={cn(
            "flex h-10 items-center overflow-hidden rounded-lg border",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "border-error-500 ring-2 ring-error-500/30"
              : "border-primary-200 dark:border-primary-700 focus-within:border-primary-400 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/30",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        >
          <span className="flex h-full items-center border-r border-primary-200 bg-primary-100 px-3 text-sm font-medium text-primary-600 dark:border-primary-700 dark:bg-primary-800 dark:text-primary-400">
            {symbol}
          </span>
          <input
            ref={ref}
            id={id}
            type="text"
            inputMode="decimal"
            disabled={disabled}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            placeholder="0.00"
            className={cn(
              "w-full flex-1 border-none bg-primary-50 px-3 text-sm dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100 outline-none",
              "placeholder:text-primary-400 dark:placeholder:text-primary-500",
              disabled && "cursor-not-allowed",
              className,
            )}
            {...props}
          />
          <span className="flex h-full items-center border-l border-primary-200 bg-primary-100 px-3 text-xs font-medium text-primary-500 dark:border-primary-700 dark:bg-primary-800 dark:text-primary-500">
            {currency}
          </span>
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

CurrencyInput.displayName = "CurrencyInput";

export default CurrencyInput;
export { type CurrencyInputProps };
