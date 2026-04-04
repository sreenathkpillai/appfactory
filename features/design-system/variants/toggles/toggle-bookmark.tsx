"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { BookmarkSimple } from "@phosphor-icons/react";

type ToggleBookmarkProps = {
  bookmarked: boolean;
  onChange: (bookmarked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

const ToggleBookmark = React.forwardRef<HTMLButtonElement, ToggleBookmarkProps>(
  ({ bookmarked, onChange, disabled, className }, ref) => {
    const [animating, setAnimating] = React.useState(false);

    const handleClick = () => {
      if (disabled) return;
      if (!bookmarked) {
        setAnimating(true);
        setTimeout(() => setAnimating(false), 400);
      }
      onChange(!bookmarked);
    };

    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={bookmarked}
        aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
        disabled={disabled}
        data-testid="toggle-bookmark"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center rounded-md p-2",
          "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
          "transition-colors duration-300",
          disabled
            ? "opacity-60 cursor-not-allowed"
            : "hover:bg-tertiary-50 dark:hover:bg-tertiary-900/30 cursor-pointer",
          className,
        )}
      >
        <BookmarkSimple
          weight={bookmarked ? "fill" : "regular"}
          className={cn(
            "h-6 w-6 transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            bookmarked
              ? "text-tertiary-500 dark:text-tertiary-400"
              : "text-primary-300 dark:text-primary-600",
            animating && "scale-125",
          )}
        />
      </button>
    );
  },
);

ToggleBookmark.displayName = "ToggleBookmark";

export default ToggleBookmark;
export { type ToggleBookmarkProps };
