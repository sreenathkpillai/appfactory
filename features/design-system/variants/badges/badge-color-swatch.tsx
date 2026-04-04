import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeColorSwatchVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-full font-mono font-medium",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      visual: {
        filled:
          "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-200",
        outlined:
          "border border-primary-300 text-primary-600 dark:border-primary-600 dark:text-primary-400",
      },
      size: {
        sm: "text-[10px] px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      visual: "filled",
      size: "md",
    },
  }
);

type BadgeColorSwatchProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeColorSwatchVariants> & {
    hex: string;
  };

function BadgeColorSwatch({
  className,
  visual,
  size,
  hex,
  ...props
}: BadgeColorSwatchProps) {
  const normalized = hex.startsWith("#") ? hex : `#${hex}`;
  const dotSize = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";

  return (
    <span
      data-testid="badge"
      className={cn(badgeColorSwatchVariants({ visual, size }), className)}
      {...props}
    >
      <span
        className={cn(dotSize, "rounded-full shrink-0 ring-1 ring-inset ring-primary-900/10 dark:ring-primary-100/10")}
        style={{ backgroundColor: normalized }}
        aria-hidden="true"
      />
      {normalized.toUpperCase()}
    </span>
  );
}

export default BadgeColorSwatch;
