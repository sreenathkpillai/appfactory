"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeCountVariants = cva(
  [
    "inline-flex items-center justify-center font-semibold tabular-nums",
    "min-w-5 h-5 text-xs",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
  ],
  {
    variants: {
      color: {
        error: "bg-red-500 text-white dark:bg-red-600",
        default: "bg-primary-500 text-white dark:bg-primary-600",
        success: "bg-emerald-500 text-white dark:bg-emerald-600",
        warning: "bg-amber-500 text-white dark:bg-amber-600",
        info: "bg-blue-500 text-white dark:bg-blue-600",
      },
    },
    defaultVariants: {
      color: "error",
    },
  }
);

type BadgeCountProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeCountVariants> & {
    count: number;
    max?: number;
  };

function BadgeCount({
  className,
  color,
  count,
  max = 99,
  ...props
}: BadgeCountProps) {
  const [animate, setAnimate] = React.useState(false);
  const prevCount = React.useRef(count);

  React.useEffect(() => {
    if (prevCount.current !== count) {
      setAnimate(true);
      prevCount.current = count;
      const timer = setTimeout(() => setAnimate(false), 300);
      return () => clearTimeout(timer);
    }
  }, [count]);

  const display = count > max ? `${max}+` : String(count);
  const isMultiDigit = display.length > 1;

  return (
    <span
      data-testid="badge"
      className={cn(
        badgeCountVariants({ color }),
        isMultiDigit ? "rounded-full px-1.5" : "rounded-full",
        animate && "scale-125",
        className
      )}
      {...props}
    >
      {display}
    </span>
  );
}

export default BadgeCount;
