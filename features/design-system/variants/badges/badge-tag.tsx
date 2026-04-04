import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeTagVariants = cva(
  [
    "inline-flex items-center gap-1 rounded-md text-xs font-medium tracking-wide uppercase",
    "border border-transparent",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-700 hover:bg-primary-200 hover:border-primary-300 dark:bg-primary-800 dark:text-primary-200 dark:hover:bg-primary-700 dark:hover:border-primary-600",
        secondary:
          "bg-secondary-100 text-secondary-700 hover:bg-secondary-200 hover:border-secondary-300 dark:bg-secondary-800 dark:text-secondary-200 dark:hover:bg-secondary-700 dark:hover:border-secondary-600",
        accent:
          "bg-accent-100 text-accent-700 hover:bg-accent-200 hover:border-accent-300 dark:bg-accent-800 dark:text-accent-200 dark:hover:bg-accent-700 dark:hover:border-accent-600",
        success:
          "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 hover:border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-300 dark:hover:bg-emerald-800/60 dark:hover:border-emerald-600",
        warning:
          "bg-amber-100 text-amber-700 hover:bg-amber-200 hover:border-amber-300 dark:bg-amber-900/50 dark:text-amber-300 dark:hover:bg-amber-800/60 dark:hover:border-amber-600",
        error:
          "bg-red-100 text-red-700 hover:bg-red-200 hover:border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:hover:bg-red-800/60 dark:hover:border-red-600",
      },
      size: {
        sm: "px-1.5 py-0.5 text-[10px]",
        md: "px-2 py-0.5",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

type BadgeTagProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeTagVariants> & {
    icon?: React.ReactNode;
  };

function BadgeTag({ className, color, size, icon, children, ...props }: BadgeTagProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeTagVariants({ color, size }), className)}
      {...props}
    >
      {icon && (
        <span className="shrink-0 [&>svg]:h-3 [&>svg]:w-3" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}

export default BadgeTag;
