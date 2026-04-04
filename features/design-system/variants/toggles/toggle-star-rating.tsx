"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Star } from "@phosphor-icons/react";

type ToggleStarRatingProps = {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  disabled?: boolean;
  className?: string;
};

const ToggleStarRating = React.forwardRef<HTMLDivElement, ToggleStarRatingProps>(
  ({ value, onChange, max = 5, disabled, className }, ref) => {
    const [hovered, setHovered] = React.useState<number | null>(null);
    const display = hovered ?? value;

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-label="Star rating"
        data-testid="toggle-star-rating"
        className={cn(
          "inline-flex items-center gap-1",
          disabled && "opacity-60 cursor-not-allowed",
          className,
        )}
        onMouseLeave={() => setHovered(null)}
      >
        {Array.from({ length: max }, (_, i) => {
          const starValue = i + 1;
          const filled = starValue <= display;
          return (
            <button
              key={starValue}
              type="button"
              role="radio"
              aria-checked={starValue === value}
              aria-label={`${starValue} star${starValue > 1 ? "s" : ""}`}
              disabled={disabled}
              onClick={() => onChange(starValue)}
              onMouseEnter={() => !disabled && setHovered(starValue)}
              className={cn(
                "p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 rounded",
                "transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                "hover:scale-125",
              )}
            >
              <Star
                weight={filled ? "fill" : "regular"}
                className={cn(
                  "h-6 w-6 transition-colors duration-300",
                  filled
                    ? "text-tertiary-500 dark:text-tertiary-400"
                    : "text-primary-200 dark:text-primary-700",
                )}
              />
            </button>
          );
        })}
      </div>
    );
  },
);

ToggleStarRating.displayName = "ToggleStarRating";

export default ToggleStarRating;
export { type ToggleStarRatingProps };
