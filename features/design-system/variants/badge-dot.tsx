"use client";

import { type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeDotVariants = cva(
  [
    "inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary",
  ],
  {
    variants: {
      color: {
        primary: "",
        success: "",
        warning: "",
        danger: "",
        neutral: "",
      },
      animated: {
        true: "",
        false: "",
      },
    },
    defaultVariants: {
      color: "neutral",
      animated: false,
    },
  }
);

const dotColorMap: Record<string, string> = {
  primary: "bg-primary-500",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-error",
  neutral: "bg-text-tertiary",
};

const dotPingColorMap: Record<string, string> = {
  primary: "bg-primary-500",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-error",
  neutral: "bg-text-tertiary",
};

type BadgeDotVariantProps = VariantProps<typeof badgeDotVariants>;

interface BadgeDotProps
  extends HTMLAttributes<HTMLSpanElement>,
    BadgeDotVariantProps {}

/**
 * Dot Badge
 *
 * A compact badge with a colored status dot indicator. Optionally animated
 * with a ping effect for live/active states. Ideal for status indicators,
 * connection states, and activity presence.
 *
 * Colors: primary, success, warning, danger, neutral
 * Animated: true (ping effect) | false (static dot)
 */
function BadgeDot({
  className,
  color,
  animated,
  children,
  ...props
}: BadgeDotProps) {
  const colorKey = color ?? "neutral";
  const dotColor = dotColorMap[colorKey] ?? dotColorMap.neutral;
  const pingColor = dotPingColorMap[colorKey] ?? dotPingColorMap.neutral;

  return (
    <span
      data-testid="badge"
      className={cn(badgeDotVariants({ color, animated }), className)}
      {...props}
    >
      <span className="relative flex h-2 w-2">
        {animated && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              pingColor
            )}
          />
        )}
        <span
          aria-hidden="true"
          className={cn("relative inline-flex h-2 w-2 rounded-full", dotColor)}
        />
      </span>
      {children}
    </span>
  );
}
BadgeDot.displayName = "BadgeDot";

export { BadgeDot, badgeDotVariants };
export type { BadgeDotProps };
