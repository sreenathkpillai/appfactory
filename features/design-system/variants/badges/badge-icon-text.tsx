import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeIconTextVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-full font-medium tracking-wide",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
    "[&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:shrink-0",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-200",
        secondary:
          "bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-200",
        tertiary:
          "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-800 dark:text-tertiary-200",
        success:
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
        warning:
          "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
        error:
          "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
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

type BadgeIconTextProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeIconTextVariants> & {
    icon: React.ReactNode;
  };

function BadgeIconText({
  className,
  color,
  size,
  icon,
  children,
  ...props
}: BadgeIconTextProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeIconTextVariants({ color, size }), className)}
      {...props}
    >
      {icon}
      {children}
    </span>
  );
}

export default BadgeIconText;
