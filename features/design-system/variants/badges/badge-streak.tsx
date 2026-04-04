import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeStreakVariants = cva(
  [
    "inline-flex items-center gap-1 rounded-full font-bold tabular-nums",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-110",
  ],
  {
    variants: {
      intensity: {
        low:
          "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
        medium:
          "bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300",
        high:
          "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
        blazing:
          "bg-gradient-to-r from-orange-500 to-red-500 text-orange-50 dark:from-orange-600 dark:to-red-600 dark:text-orange-100",
      },
      size: {
        sm: "text-xs px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      intensity: "medium",
      size: "md",
    },
  }
);

type BadgeStreakProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeStreakVariants> & {
    count: number;
  };

function BadgeStreak({ className, intensity, size, count, ...props }: BadgeStreakProps) {
  const resolvedIntensity = intensity ?? (
    count >= 30 ? "blazing" : count >= 14 ? "high" : count >= 7 ? "medium" : "low"
  );

  return (
    <span
      data-testid="badge"
      className={cn(badgeStreakVariants({ intensity: resolvedIntensity, size }), className)}
      {...props}
    >
      <svg
        className="h-3.5 w-3.5 shrink-0"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177A7.547 7.547 0 016.648 6.61a.75.75 0 00-1.152.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.313-1.172c.628.465 1.35.81 2.133 1a5.99 5.99 0 011.925-3.545 3.75 3.75 0 013.255 3.717z"
          clipRule="evenodd"
        />
      </svg>
      {count}
    </span>
  );
}

export default BadgeStreak;
