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
            "text-sm font-medium",
            error
              ? "text-error-600 dark:text-error-400"
              : "text-primary-700 dark:text-primary-300",
          )}
        >
          {label}
        </label>

        <div className="relative">
          <input
            ref={ref}
            id={id}
            data-testid="input"
            disabled={disabled}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            className={cn(
              "w-full border-b-2 bg-transparent px-0 py-2 text-sm",
              "text-primary-900 dark:text-primary-100",
              "placeholder:text-primary-400 dark:placeholder:text-primary-500",
              "outline-none",
              "transition-[border-color] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              error
                ? "border-error-500 dark:border-error-500"
                : "border-primary-200 dark:border-primary-700 focus:border-primary-500 dark:focus:border-primary-400",
              disabled && "opacity-60 cursor-not-allowed",
              className,
            )}
            {...props}
          />
        </div>

        {error && (
          <p id={errorId} className="text-xs text-error-600 dark:text-error-400">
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
    );
  },
);

Input.displayName = "InputUnderline";

export default Input;
export { type InputProps };
