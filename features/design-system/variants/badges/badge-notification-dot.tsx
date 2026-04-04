import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeNotificationDotVariants = cva(
  [
    "absolute block rounded-full ring-2 ring-primary-50 dark:ring-primary-950",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
  ],
  {
    variants: {
      color: {
        error: "bg-red-500 dark:bg-red-400",
        default: "bg-primary-500 dark:bg-primary-400",
        success: "bg-emerald-500 dark:bg-emerald-400",
        warning: "bg-amber-500 dark:bg-amber-400",
        info: "bg-blue-500 dark:bg-blue-400",
      },
      size: {
        sm: "h-1.5 w-1.5",
        md: "h-2 w-2",
        lg: "h-2.5 w-2.5",
      },
      position: {
        "top-right": "top-0 right-0 -translate-y-1/3 translate-x-1/3",
        "top-left": "top-0 left-0 -translate-y-1/3 -translate-x-1/3",
        "bottom-right": "bottom-0 right-0 translate-y-1/3 translate-x-1/3",
        "bottom-left": "bottom-0 left-0 translate-y-1/3 -translate-x-1/3",
      },
      pulse: {
        true: "animate-pulse",
        false: "",
      },
    },
    defaultVariants: {
      color: "error",
      size: "md",
      position: "top-right",
      pulse: false,
    },
  }
);

type BadgeNotificationDotProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeNotificationDotVariants>;

function BadgeNotificationDot({
  className,
  color,
  size,
  position,
  pulse,
  ...props
}: BadgeNotificationDotProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeNotificationDotVariants({ color, size, position, pulse }), className)}
      aria-hidden="true"
      {...props}
    />
  );
}

export default BadgeNotificationDot;
