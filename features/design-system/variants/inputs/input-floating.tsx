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
    const describedBy = [
      error ? errorId : undefined,
      helperText && !error ? helperId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

    return (
      <div className="flex flex-col gap-1">
        <div className="group relative">
          <input
            ref={ref}
            id={id}
            data-testid="input"
            disabled={disabled}
            placeholder=" "
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            className={cn(
              "peer w-full border-b-2 bg-transparent px-0 pb-1.5 pt-5 text-sm",
              "text-primary-900 dark:text-primary-100",
              "outline-none transition-colors duration-200 ease-out",
              error
                ? "border-error-500 dark:border-error-500"
                : "border-primary-200 dark:border-primary-700 focus:border-primary-500 dark:focus:border-primary-500",
              disabled && "opacity-60 cursor-not-allowed",
              className,
            )}
            {...props}
          />

          <label
            htmlFor={id}
            className={cn(
              "pointer-events-none absolute left-0 top-1/2 origin-top-left",
              "text-sm transition-all duration-200 ease-out",
              "peer-placeholder-shown:translate-y-[-50%] peer-placeholder-shown:scale-100",
              "peer-focus:translate-y-[-1.5rem] peer-focus:scale-75",
              "peer-[:not(:placeholder-shown)]:translate-y-[-1.5rem] peer-[:not(:placeholder-shown)]:scale-75",
              error
                ? "text-error-600 dark:text-error-400 peer-focus:text-error-500"
                : "text-primary-400 dark:text-primary-500 peer-focus:text-primary-500 dark:peer-focus:text-primary-400",
            )}
          >
            {label}
          </label>
        </div>

        {error && (
          <p id={errorId} className="text-xs text-error-600 dark:text-error-400">
            {error}
          </p>
        )}

        {helperText && !error && (
          <p id={helperId} className="text-xs text-primary-400 dark:text-primary-500">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
export { type InputProps };
