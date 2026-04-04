import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeTrendingVariants = cva(
  [
    "inline-flex items-center gap-1 rounded-full font-semibold tabular-nums",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      direction: {
        up: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
        down: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
        flat: "bg-primary-100 text-primary-600 dark:bg-primary-800 dark:text-primary-300",
      },
      size: {
        sm: "text-[10px] px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      direction: "up",
      size: "md",
    },
  }
);

type BadgeTrendingProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeTrendingVariants> & {
    value: number;
  };

function BadgeTrending({ className, direction, size, value, ...props }: BadgeTrendingProps) {
  const dir = direction ?? "up";
  const prefix = dir === "up" ? "+" : dir === "down" ? "-" : "";
  const absVal = Math.abs(value);

  return (
    <span
      data-testid="badge"
      className={cn(badgeTrendingVariants({ direction, size }), className)}
      {...props}
    >
      {dir === "up" && (
        <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
        </svg>
      )}
      {dir === "down" && (
        <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6L9 12.75l4.286-4.286a11.948 11.948 0 014.306 6.43l.776 2.898m0 0l3.182-5.511m-3.182 5.51l-5.511-3.181" />
        </svg>
      )}
      {dir === "flat" && (
        <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 12h9" />
        </svg>
      )}
      {prefix}{absVal}%
    </span>
  );
}

export default BadgeTrending;
