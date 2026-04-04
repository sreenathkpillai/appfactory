"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Eye, EyeSlash } from "@phosphor-icons/react";

type PasswordInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  error?: string;
};

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, id, label, error, disabled, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);
    const errorId = `${id}-error`;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={id}
          className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            data-testid="password-input"
            type={visible ? "text" : "password"}
            disabled={disabled}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            className={cn(
              "w-full rounded-lg border px-3 py-2 pr-10 text-sm",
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
          <button
            type="button"
            tabIndex={-1}
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible((v) => !v)}
            className={cn(
              "absolute right-3 top-1/2 -translate-y-1/2",
              "text-primary-400 hover:text-primary-600 dark:text-primary-500 dark:hover:text-primary-300",
              "transition-colors duration-150",
            )}
          >
            {visible ? <EyeSlash className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
export { type PasswordInputProps };
