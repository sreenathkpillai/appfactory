import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeTimeAgoVariants = cva(
  [
    "inline-flex items-center gap-1 rounded-full font-medium tabular-nums",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-600 dark:bg-primary-800 dark:text-primary-300",
        secondary:
          "bg-secondary-100 text-secondary-600 dark:bg-secondary-800 dark:text-secondary-300",
      },
      size: {
        sm: "text-[10px] px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

type BadgeTimeAgoProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeTimeAgoVariants> & {
    label: string;
  };

function BadgeTimeAgo({ className, color, size, label, ...props }: BadgeTimeAgoProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeTimeAgoVariants({ color, size }), className)}
      {...props}
    >
      <svg
        className="h-3 w-3 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      {label}
    </span>
  );
}

export default BadgeTimeAgo;
