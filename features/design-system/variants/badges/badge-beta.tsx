import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeBetaVariants = cva(
  [
    "inline-flex items-center rounded-md font-bold uppercase tracking-widest border border-dashed",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "border-primary-400 bg-primary-500/10 text-primary-600 hover:bg-primary-500/20 dark:border-primary-500 dark:bg-primary-500/10 dark:text-primary-400 dark:hover:bg-primary-500/20",
        secondary:
          "border-secondary-400 bg-secondary-500/10 text-secondary-600 hover:bg-secondary-500/20 dark:border-secondary-500 dark:bg-secondary-500/10 dark:text-secondary-400 dark:hover:bg-secondary-500/20",
        tertiary:
          "border-tertiary-400 bg-tertiary-500/10 text-tertiary-600 hover:bg-tertiary-500/20 dark:border-tertiary-500 dark:bg-tertiary-500/10 dark:text-tertiary-400 dark:hover:bg-tertiary-500/20",
      },
      size: {
        sm: "text-[10px] px-1.5 py-0.5",
        md: "text-xs px-2 py-0.5",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

type BadgeBetaProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeBetaVariants>;

function BadgeBeta({ className, color, size, ...props }: BadgeBetaProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeBetaVariants({ color, size }), className)}
      {...props}
    >
      BETA
    </span>
  );
}

export default BadgeBeta;
