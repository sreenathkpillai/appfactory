import * as React from "react";
import { cn } from "@/lib/utils";

type ColorInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  error?: string;
};

const ColorInput = React.forwardRef<HTMLInputElement, ColorInputProps>(
  ({ className, id, label, error, disabled, value, defaultValue, ...props }, ref) => {
    const errorId = `${id}-error`;
    const display = String(value ?? defaultValue ?? "#000000");

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          data-testid="color-input"
          className={cn(
            "flex h-10 items-center gap-3 rounded-lg border px-3",
            "bg-primary-50 dark:bg-primary-900",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "border-error-500 ring-2 ring-error-500/30"
              : "border-primary-200 dark:border-primary-700 focus-within:border-primary-400 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/30",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        >
          <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-md border border-primary-200 dark:border-primary-700">
            <input
              ref={ref}
              id={id}
              type="color"
              disabled={disabled}
              value={value}
              defaultValue={defaultValue}
              aria-describedby={error ? errorId : undefined}
              aria-invalid={error ? true : undefined}
              className={cn(
                "absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] cursor-pointer border-none p-0",
                disabled && "cursor-not-allowed",
                className,
              )}
              {...props}
            />
          </div>
          <span className="text-sm font-mono text-primary-600 dark:text-primary-400 uppercase">
            {display}
          </span>
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

ColorInput.displayName = "ColorInput";

export default ColorInput;
export { type ColorInputProps };
