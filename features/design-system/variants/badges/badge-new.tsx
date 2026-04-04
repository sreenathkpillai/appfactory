import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeNewVariants = cva(
  [
    "relative inline-flex items-center rounded-full font-bold uppercase tracking-widest overflow-hidden",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-500 text-primary-50 dark:bg-primary-600 dark:text-primary-100",
        tertiary:
          "bg-tertiary-500 text-tertiary-50 dark:bg-tertiary-600 dark:text-tertiary-100",
        success:
          "bg-emerald-500 text-emerald-50 dark:bg-emerald-600 dark:text-emerald-100",
      },
      size: {
        sm: "text-[10px] px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

type BadgeNewProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeNewVariants>;

function BadgeNew({ className, color, size, ...props }: BadgeNewProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeNewVariants({ color, size }), className)}
      {...props}
    >
      NEW
      <span
        className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent"
        aria-hidden="true"
      />
    </span>
  );
}

export default BadgeNew;
