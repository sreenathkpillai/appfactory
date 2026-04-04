import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeGlowVariants = cva(
  [
    "inline-flex items-center rounded-full font-medium tracking-wide",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-700 shadow-[0_0_8px] shadow-primary-500/30 hover:shadow-[0_0_16px] hover:shadow-primary-500/50 dark:bg-primary-800 dark:text-primary-200",
        success:
          "bg-emerald-100 text-emerald-700 shadow-[0_0_8px] shadow-emerald-500/30 hover:shadow-[0_0_16px] hover:shadow-emerald-500/50 dark:bg-emerald-900/50 dark:text-emerald-300",
        warning:
          "bg-amber-100 text-amber-700 shadow-[0_0_8px] shadow-amber-500/30 hover:shadow-[0_0_16px] hover:shadow-amber-500/50 dark:bg-amber-900/50 dark:text-amber-300",
        error:
          "bg-red-100 text-red-700 shadow-[0_0_8px] shadow-red-500/30 hover:shadow-[0_0_16px] hover:shadow-red-500/50 dark:bg-red-900/50 dark:text-red-300",
        info:
          "bg-blue-100 text-blue-700 shadow-[0_0_8px] shadow-blue-500/30 hover:shadow-[0_0_16px] hover:shadow-blue-500/50 dark:bg-blue-900/50 dark:text-blue-300",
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

type BadgeGlowProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeGlowVariants>;

function BadgeGlow({ className, color, size, ...props }: BadgeGlowProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeGlowVariants({ color, size }), className)}
      {...props}
    />
  );
}

export default BadgeGlow;
