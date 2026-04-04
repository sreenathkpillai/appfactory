import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeLabelVariants = cva(
  [
    "inline-flex items-center overflow-hidden rounded-full font-medium",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default: "",
        success: "",
        warning: "",
        error: "",
        info: "",
      },
      size: {
        sm: "text-[10px]",
        md: "text-xs",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

const keyColors: Record<string, string> = {
  default: "bg-primary-200 text-primary-700 dark:bg-primary-700 dark:text-primary-200",
  success: "bg-emerald-200 text-emerald-700 dark:bg-emerald-800 dark:text-emerald-200",
  warning: "bg-amber-200 text-amber-700 dark:bg-amber-800 dark:text-amber-200",
  error: "bg-red-200 text-red-700 dark:bg-red-800 dark:text-red-200",
  info: "bg-blue-200 text-blue-700 dark:bg-blue-800 dark:text-blue-200",
};

const valColors: Record<string, string> = {
  default: "bg-primary-100 text-primary-600 dark:bg-primary-800/60 dark:text-primary-300",
  success: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300",
  warning: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
  error: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300",
  info: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
};

type BadgeLabelProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeLabelVariants> & {
    label: string;
    value: string;
  };

function BadgeLabel({ className, color, size, label, value, ...props }: BadgeLabelProps) {
  const key = color ?? "default";
  const pad = size === "sm" ? "px-1.5 py-0.5" : "px-2 py-0.5";

  return (
    <span
      data-testid="badge"
      className={cn(badgeLabelVariants({ color, size }), className)}
      {...props}
    >
      <span className={cn(pad, keyColors[key])}>{label}</span>
      <span className={cn(pad, valColors[key])}>{value}</span>
    </span>
  );
}

export default BadgeLabel;
