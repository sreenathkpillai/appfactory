import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeIconVariants = cva(
  [
    "inline-flex items-center justify-center rounded-full",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-110",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-600 hover:bg-primary-200 dark:bg-primary-800 dark:text-primary-300 dark:hover:bg-primary-700",
        secondary:
          "bg-secondary-100 text-secondary-600 hover:bg-secondary-200 dark:bg-secondary-800 dark:text-secondary-300 dark:hover:bg-secondary-700",
        tertiary:
          "bg-tertiary-100 text-tertiary-600 hover:bg-tertiary-200 dark:bg-tertiary-800 dark:text-tertiary-300 dark:hover:bg-tertiary-700",
        success:
          "bg-emerald-100 text-emerald-600 hover:bg-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:hover:bg-emerald-900/70",
        error:
          "bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-300 dark:hover:bg-red-900/70",
      },
      size: {
        sm: "h-5 w-5 [&>svg]:h-3 [&>svg]:w-3",
        md: "h-6 w-6 [&>svg]:h-3.5 [&>svg]:w-3.5",
        lg: "h-8 w-8 [&>svg]:h-4 [&>svg]:w-4",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

type BadgeIconProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeIconVariants> & {
    icon: React.ReactNode;
  };

function BadgeIcon({ className, color, size, icon, ...props }: BadgeIconProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeIconVariants({ color, size }), className)}
      aria-hidden="true"
      {...props}
    >
      {icon}
    </span>
  );
}

export default BadgeIcon;
