import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgePillVariants = cva(
  "inline-flex items-center rounded-full font-medium tracking-wide",
  {
    variants: {
      visual: {
        solid: "",
        subtle: "",
        outline: "border bg-transparent",
      },
      color: {
        default: "",
        secondary: "",
        accent: "",
        success: "",
        warning: "",
        error: "",
        info: "",
      },
      size: {
        sm: "text-xs px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
        lg: "text-sm px-3 py-1",
      },
    },
    compoundVariants: [
      // Solid
      { visual: "solid", color: "default", className: "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-200" },
      { visual: "solid", color: "secondary", className: "bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-200" },
      { visual: "solid", color: "accent", className: "bg-accent-100 text-accent-700 dark:bg-accent-800 dark:text-accent-200" },
      { visual: "solid", color: "success", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300" },
      { visual: "solid", color: "warning", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300" },
      { visual: "solid", color: "error", className: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300" },
      { visual: "solid", color: "info", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300" },
      // Subtle
      { visual: "subtle", color: "default", className: "bg-primary-500/10 text-primary-700 dark:text-primary-300" },
      { visual: "subtle", color: "secondary", className: "bg-secondary-500/10 text-secondary-700 dark:text-secondary-300" },
      { visual: "subtle", color: "accent", className: "bg-accent-500/10 text-accent-700 dark:text-accent-300" },
      { visual: "subtle", color: "success", className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
      { visual: "subtle", color: "warning", className: "bg-amber-500/10 text-amber-700 dark:text-amber-300" },
      { visual: "subtle", color: "error", className: "bg-red-500/10 text-red-700 dark:text-red-300" },
      { visual: "subtle", color: "info", className: "bg-blue-500/10 text-blue-700 dark:text-blue-300" },
      // Outline
      { visual: "outline", color: "default", className: "border-primary-300 dark:border-primary-600 text-primary-600 dark:text-primary-400" },
      { visual: "outline", color: "secondary", className: "border-secondary-300 dark:border-secondary-600 text-secondary-600 dark:text-secondary-400" },
      { visual: "outline", color: "accent", className: "border-accent-300 dark:border-accent-600 text-accent-600 dark:text-accent-400" },
      { visual: "outline", color: "success", className: "border-emerald-300 dark:border-emerald-600 text-emerald-600 dark:text-emerald-400" },
      { visual: "outline", color: "warning", className: "border-amber-300 dark:border-amber-600 text-amber-600 dark:text-amber-400" },
      { visual: "outline", color: "error", className: "border-red-300 dark:border-red-600 text-red-600 dark:text-red-400" },
      { visual: "outline", color: "info", className: "border-blue-300 dark:border-blue-600 text-blue-600 dark:text-blue-400" },
    ],
    defaultVariants: {
      visual: "solid",
      color: "default",
      size: "md",
    },
  }
);

type BadgePillProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgePillVariants>;

function BadgePill({ className, visual, color, size, ...props }: BadgePillProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgePillVariants({ visual, color, size }), className)}
      {...props}
    />
  );
}

export default BadgePill;
