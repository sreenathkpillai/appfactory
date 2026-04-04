"use client";

import { type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex items-center rounded-full font-medium transition-colors",
    "px-2.5 py-0.5 text-xs",
  ],
  {
    variants: {
      variant: {
        solid: "",
        subtle: "",
        outline: "bg-transparent border",
      },
      color: {
        primary: "",
        success: "",
        warning: "",
        danger: "",
        neutral: "",
      },
    },
    compoundVariants: [
      // Solid
      { variant: "solid", color: "primary", class: "bg-primary-500 text-white" },
      { variant: "solid", color: "success", class: "bg-success text-white" },
      { variant: "solid", color: "warning", class: "bg-warning text-white" },
      { variant: "solid", color: "danger", class: "bg-error text-white" },
      { variant: "solid", color: "neutral", class: "bg-text-secondary text-white" },
      // Subtle
      { variant: "subtle", color: "primary", class: "bg-primary-500/10 text-primary-500" },
      { variant: "subtle", color: "success", class: "bg-success/10 text-success" },
      { variant: "subtle", color: "warning", class: "bg-warning/10 text-warning" },
      { variant: "subtle", color: "danger", class: "bg-error/10 text-error" },
      { variant: "subtle", color: "neutral", class: "bg-text-secondary/10 text-text-secondary" },
      // Outline
      { variant: "outline", color: "primary", class: "border-primary-500 text-primary-500" },
      { variant: "outline", color: "success", class: "border-success text-success" },
      { variant: "outline", color: "warning", class: "border-warning text-warning" },
      { variant: "outline", color: "danger", class: "border-error text-error" },
      { variant: "outline", color: "neutral", class: "border-border text-text-secondary" },
    ],
    defaultVariants: {
      variant: "solid",
      color: "primary",
    },
  }
);

type BadgeVariantProps = VariantProps<typeof badgeVariants>;

interface BadgePillProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "color">,
    BadgeVariantProps {}

/**
 * Pill Badge
 *
 * A rounded pill-shaped badge with three visual treatments: solid, subtle, and outline.
 * Five color options map to semantic states.
 *
 * Use for tags, categories, status labels, or any small indicator.
 */
function BadgePill({ className, variant, color, ...props }: BadgePillProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeVariants({ variant, color }), className)}
      {...props}
    />
  );
}
BadgePill.displayName = "BadgePill";

export { BadgePill, badgeVariants };
export type { BadgePillProps };
