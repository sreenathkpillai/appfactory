"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type SearchInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "id"
> & {
  id: string;
  onClear?: () => void;
};

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, id, value, onClear, disabled, ...props }, ref) => {
    const hasValue =
      value !== undefined && value !== null && String(value).length > 0;

    return (
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-400 dark:text-primary-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>

        <input
          ref={ref}
          id={id}
          data-testid="search-input"
          type="search"
          disabled={disabled}
          value={value}
          className={cn(
            "w-full rounded-lg py-2 pl-10 pr-20 text-sm",
            "bg-primary-50 dark:bg-primary-900",
            "text-primary-900 dark:text-primary-100",
            "placeholder:text-primary-400 dark:placeholder:text-primary-500",
            "border border-primary-200 dark:border-primary-700",
            "outline-none",
            "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            "focus:border-primary-400 dark:focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30",
            disabled && "opacity-60 cursor-not-allowed",
            className,
          )}
          {...props}
        />

        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
          {hasValue && onClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear search"
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full",
                "text-primary-400 hover:text-primary-600 dark:text-primary-500 dark:hover:text-primary-300",
                "transition-colors duration-150",
              )}
            >
              <svg
                className="h-3.5 w-3.5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}

          {!hasValue && (
            <kbd
              className={cn(
                "pointer-events-none hidden select-none items-center rounded border px-1.5 text-[10px] font-medium sm:flex",
                "border-primary-200 dark:border-primary-700",
                "text-primary-400 dark:text-primary-500",
                "bg-primary-100/50 dark:bg-primary-800/50",
              )}
            >
              /
            </kbd>
          )}
        </div>
      </div>
    );
  },
);

SearchInput.displayName = "SearchInput";

export default SearchInput;
export { type SearchInputProps };
