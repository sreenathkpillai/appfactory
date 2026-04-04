import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVersionVariants = cva(
  [
    "inline-flex items-center rounded-md font-mono font-medium tabular-nums",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-700 ring-1 ring-inset ring-primary-300/40 dark:bg-primary-800 dark:text-primary-300 dark:ring-primary-600/40",
        secondary:
          "bg-secondary-100 text-secondary-700 ring-1 ring-inset ring-secondary-300/40 dark:bg-secondary-800 dark:text-secondary-300 dark:ring-secondary-600/40",
        tertiary:
          "bg-tertiary-100 text-tertiary-700 ring-1 ring-inset ring-tertiary-300/40 dark:bg-tertiary-800 dark:text-tertiary-300 dark:ring-tertiary-600/40",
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

type BadgeVersionProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeVersionVariants> & {
    version: string;
  };

function BadgeVersion({ className, color, size, version, ...props }: BadgeVersionProps) {
  const display = version.startsWith("v") ? version : `v${version}`;
  return (
    <span
      data-testid="badge"
      className={cn(badgeVersionVariants({ color, size }), className)}
      {...props}
    >
      {display}
    </span>
  );
}

export default BadgeVersion;
