import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeSoftVariants = cva(
  [
    "inline-flex items-center rounded-full font-medium tracking-wide",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100/80 text-primary-700 hover:bg-primary-100 dark:bg-primary-900/30 dark:text-primary-300 dark:hover:bg-primary-900/50",
        secondary:
          "bg-secondary-100/80 text-secondary-700 hover:bg-secondary-100 dark:bg-secondary-900/30 dark:text-secondary-300 dark:hover:bg-secondary-900/50",
        tertiary:
          "bg-tertiary-100/80 text-tertiary-700 hover:bg-tertiary-100 dark:bg-tertiary-900/30 dark:text-tertiary-300 dark:hover:bg-tertiary-900/50",
        success:
          "bg-emerald-100/80 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50",
        warning:
          "bg-amber-100/80 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/50",
        error:
          "bg-red-100/80 text-red-700 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50",
        info:
          "bg-blue-100/80 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50",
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

type BadgeSoftProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeSoftVariants>;

function BadgeSoft({ className, color, size, ...props }: BadgeSoftProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeSoftVariants({ color, size }), className)}
      {...props}
    />
  );
}

export default BadgeSoft;
