import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeOutlineVariants = cva(
  [
    "inline-flex items-center rounded-full font-medium tracking-wide border",
    "bg-transparent",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "border-primary-400 text-primary-600 hover:bg-primary-500/10 dark:border-primary-500 dark:text-primary-400 dark:hover:bg-primary-500/10",
        secondary:
          "border-secondary-400 text-secondary-600 hover:bg-secondary-500/10 dark:border-secondary-500 dark:text-secondary-400 dark:hover:bg-secondary-500/10",
        tertiary:
          "border-tertiary-400 text-tertiary-600 hover:bg-tertiary-500/10 dark:border-tertiary-500 dark:text-tertiary-400 dark:hover:bg-tertiary-500/10",
        success:
          "border-emerald-400 text-emerald-600 hover:bg-emerald-500/10 dark:border-emerald-500 dark:text-emerald-400 dark:hover:bg-emerald-500/10",
        warning:
          "border-amber-400 text-amber-600 hover:bg-amber-500/10 dark:border-amber-500 dark:text-amber-400 dark:hover:bg-amber-500/10",
        error:
          "border-red-400 text-red-600 hover:bg-red-500/10 dark:border-red-500 dark:text-red-400 dark:hover:bg-red-500/10",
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

type BadgeOutlineProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeOutlineVariants>;

function BadgeOutline({ className, color, size, ...props }: BadgeOutlineProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeOutlineVariants({ color, size }), className)}
      {...props}
    />
  );
}

export default BadgeOutline;
