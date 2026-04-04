import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeStatusBarVariants = cva(
  [
    "relative inline-flex items-center overflow-hidden rounded-lg font-medium",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-200",
        success:
          "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200",
        warning:
          "bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
        error:
          "bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-200",
        info:
          "bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200",
      },
      size: {
        sm: "text-xs px-2.5 py-1 pb-2",
        md: "text-xs px-3 py-1.5 pb-2.5",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

const barColorMap: Record<string, string> = {
  default:
    "bg-primary-400 group-hover/bar:bg-primary-500 dark:bg-primary-500 dark:group-hover/bar:bg-primary-400",
  success:
    "bg-emerald-400 group-hover/bar:bg-emerald-500 dark:bg-emerald-500 dark:group-hover/bar:bg-emerald-400",
  warning:
    "bg-amber-400 group-hover/bar:bg-amber-500 dark:bg-amber-500 dark:group-hover/bar:bg-amber-400",
  error:
    "bg-red-400 group-hover/bar:bg-red-500 dark:bg-red-500 dark:group-hover/bar:bg-red-400",
  info:
    "bg-blue-400 group-hover/bar:bg-blue-500 dark:bg-blue-500 dark:group-hover/bar:bg-blue-400",
};

type BadgeStatusBarProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeStatusBarVariants> & {
    progress?: number;
  };

function BadgeStatusBar({
  className,
  color,
  size,
  progress = 0,
  children,
  ...props
}: BadgeStatusBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const colorKey = color ?? "default";

  return (
    <span
      data-testid="badge"
      className={cn(
        "group/bar",
        badgeStatusBarVariants({ color, size }),
        className
      )}
      {...props}
    >
      {children}
      <span
        className={cn(
          "absolute bottom-0 left-0 h-[3px] transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          barColorMap[colorKey]
        )}
        style={{ width: `${clampedProgress}%` }}
        role="progressbar"
        aria-valuenow={clampedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </span>
  );
}

export default BadgeStatusBar;
