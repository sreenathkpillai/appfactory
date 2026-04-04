"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeCountdownVariants = cva(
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
        error:
          "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
        warning:
          "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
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

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

type BadgeCountdownProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeCountdownVariants> & {
    /** Target date to count down to */
    target: Date;
    /** Callback when countdown reaches zero */
    onComplete?: () => void;
  };

function BadgeCountdown({
  className,
  color,
  size,
  target,
  onComplete,
  ...props
}: BadgeCountdownProps) {
  const calcRemaining = React.useCallback(() => {
    return Math.max(0, Math.floor((target.getTime() - Date.now()) / 1000));
  }, [target]);

  const [remaining, setRemaining] = React.useState(calcRemaining);

  React.useEffect(() => {
    const id = setInterval(() => {
      const next = calcRemaining();
      setRemaining(next);
      if (next === 0) {
        clearInterval(id);
        onComplete?.();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [calcRemaining, onComplete]);

  return (
    <span
      data-testid="badge"
      className={cn(
        badgeCountdownVariants({ color, size }),
        remaining === 0 && "opacity-60",
        className
      )}
      {...props}
    >
      <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {formatTime(remaining)}
    </span>
  );
}

export default BadgeCountdown;
