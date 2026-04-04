"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Heart } from "@phosphor-icons/react";

type ToggleFavoriteProps = {
  favorited: boolean;
  onChange: (favorited: boolean) => void;
  disabled?: boolean;
  className?: string;
};

const ToggleFavorite = React.forwardRef<HTMLButtonElement, ToggleFavoriteProps>(
  ({ favorited, onChange, disabled, className }, ref) => {
    const [animating, setAnimating] = React.useState(false);

    const handleClick = () => {
      if (disabled) return;
      if (!favorited) {
        setAnimating(true);
        setTimeout(() => setAnimating(false), 400);
      }
      onChange(!favorited);
    };

    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={favorited}
        aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
        disabled={disabled}
        data-testid="toggle-favorite"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center rounded-full p-2",
          "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
          "transition-colors duration-300",
          disabled
            ? "opacity-60 cursor-not-allowed"
            : "hover:bg-secondary-50 dark:hover:bg-secondary-900/30 cursor-pointer",
          className,
        )}
      >
        <Heart
          weight={favorited ? "fill" : "regular"}
          className={cn(
            "h-6 w-6 transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            favorited
              ? "text-secondary-500 dark:text-secondary-400"
              : "text-primary-300 dark:text-primary-600",
            animating && "scale-130",
          )}
        />
      </button>
    );
  },
);

ToggleFavorite.displayName = "ToggleFavorite";

export default ToggleFavorite;
export { type ToggleFavoriteProps };
