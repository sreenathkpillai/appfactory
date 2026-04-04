import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeGradientVariants = cva(
  [
    "inline-flex items-center rounded-full font-medium tracking-wide",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105 hover:shadow-md",
  ],
  {
    variants: {
      color: {
        default:
          "bg-gradient-to-r from-primary-500 to-secondary-500 text-primary-50 dark:from-primary-600 dark:to-secondary-600",
        warm:
          "bg-gradient-to-r from-amber-500 to-red-500 text-amber-50 dark:from-amber-600 dark:to-red-600",
        cool:
          "bg-gradient-to-r from-blue-500 to-emerald-500 text-blue-50 dark:from-blue-600 dark:to-emerald-600",
        vivid:
          "bg-gradient-to-r from-tertiary-500 to-primary-500 text-tertiary-50 dark:from-tertiary-600 dark:to-primary-600",
        sunset:
          "bg-gradient-to-r from-orange-500 via-rose-500 to-purple-500 text-orange-50 dark:from-orange-600 dark:via-rose-600 dark:to-purple-600",
      },
      size: {
        sm: "text-xs px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
        lg: "text-sm px-3 py-1",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

type BadgeGradientProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeGradientVariants>;

function BadgeGradient({ className, color, size, ...props }: BadgeGradientProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeGradientVariants({ color, size }), className)}
      {...props}
    />
  );
}

export default BadgeGradient;
