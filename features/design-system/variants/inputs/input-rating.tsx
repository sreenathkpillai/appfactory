"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type RatingInputProps = {
  id: string;
  label: string;
  error?: string;
  value?: number;
  max?: number;
  onChange?: (rating: number) => void;
  disabled?: boolean;
};

const RatingInput = React.forwardRef<HTMLDivElement, RatingInputProps>(
  ({ id, label, error, value = 0, max = 5, onChange, disabled }, ref) => {
    const errorId = `${id}-error`;
    const [hover, setHover] = React.useState(0);

    const display = hover || value;

    return (
      <div ref={ref} className="flex flex-col gap-1.5">
        <label className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          id={id}
          data-testid="rating-input"
          role="radiogroup"
          aria-label={label}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          className="flex gap-1"
        >
          {Array.from({ length: max }, (_, i) => {
            const star = i + 1;
            const filled = star <= display;
            return (
              <button
                key={star}
                type="button"
                disabled={disabled}
                role="radio"
                aria-checked={star === value}
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                onMouseEnter={() => !disabled && setHover(star)}
                onMouseLeave={() => setHover(0)}
                onClick={() => !disabled && onChange?.(star === value ? 0 : star)}
                className={cn(
                  "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  "hover:scale-110 focus:outline-none focus:ring-2 focus:ring-tertiary-500/30 rounded",
                  disabled && "opacity-60 cursor-not-allowed",
                )}
              >
                <svg
                  className={cn("h-6 w-6", filled ? "text-tertiary-500" : "text-primary-300 dark:text-primary-600")}
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill={filled ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth={filled ? 0 : 1.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                </svg>
              </button>
            );
          })}
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

RatingInput.displayName = "RatingInput";

export default RatingInput;
export { type RatingInputProps };
