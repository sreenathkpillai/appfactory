import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgePercentageVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-full font-semibold tabular-nums",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-200",
        success:
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
        warning:
          "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
        error:
          "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
      },
      size: {
        sm: "text-xs px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

const arcStroke: Record<string, string> = {
  default: "stroke-primary-500 dark:stroke-primary-400",
  success: "stroke-emerald-500 dark:stroke-emerald-400",
  warning: "stroke-amber-500 dark:stroke-amber-400",
  error: "stroke-red-500 dark:stroke-red-400",
};

type BadgePercentageProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgePercentageVariants> & {
    value: number;
  };

function BadgePercentage({ className, color, size, value, ...props }: BadgePercentageProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const key = color ?? "default";
  const circumference = 2 * Math.PI * 5;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <span
      data-testid="badge"
      className={cn(badgePercentageVariants({ color, size }), className)}
      {...props}
    >
      <svg className="h-3.5 w-3.5 -rotate-90 shrink-0" viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="7" cy="7" r="5" fill="none" strokeWidth="2" className="stroke-current opacity-20" />
        <circle
          cx="7" cy="7" r="5"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(arcStroke[key])}
        />
      </svg>
      {clamped}%
    </span>
  );
}

export default BadgePercentage;
