import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgePriorityVariants = cva(
  [
    "inline-flex items-center gap-1 rounded-full font-bold tabular-nums tracking-wide",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      priority: {
        p0: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
        p1: "bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300",
        p2: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
        p3: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
      },
      size: {
        sm: "text-[10px] px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      priority: "p2",
      size: "md",
    },
  }
);

const dotColors: Record<string, string> = {
  p0: "bg-red-500",
  p1: "bg-orange-500",
  p2: "bg-amber-500",
  p3: "bg-blue-500",
};

const labels: Record<string, string> = {
  p0: "P0",
  p1: "P1",
  p2: "P2",
  p3: "P3",
};

type BadgePriorityProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgePriorityVariants>;

function BadgePriority({ className, priority, size, children, ...props }: BadgePriorityProps) {
  const key = priority ?? "p2";
  return (
    <span
      data-testid="badge"
      className={cn(badgePriorityVariants({ priority, size }), className)}
      {...props}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotColors[key])}
        aria-hidden="true"
      />
      {children ?? labels[key]}
    </span>
  );
}

export default BadgePriority;
