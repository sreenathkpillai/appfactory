import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const dotVariants = cva("w-2 h-2 rounded-full shrink-0", {
  variants: {
    color: {
      default: "bg-primary-500",
      success: "bg-emerald-500",
      warning: "bg-amber-500",
      error: "bg-red-500",
      info: "bg-blue-500",
    },
    animated: {
      true: "animate-pulse",
      false: "",
    },
  },
  defaultVariants: {
    color: "default",
    animated: false,
  },
});

const badgeDotVariants = cva(
  "inline-flex items-center gap-1.5 text-primary-600 dark:text-primary-400 font-medium",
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
        sm: "text-xs",
        md: "text-xs",
      },
      animated: {
        true: "",
        false: "",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
      animated: false,
    },
  }
);

type BadgeDotProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeDotVariants>;

function BadgeDot({ className, color, size, animated, children, ...props }: BadgeDotProps) {
  return (
    <span
      data-testid="badge"
      className={cn(badgeDotVariants({ color, size, animated }), className)}
      {...props}
    >
      <span
        className={cn(dotVariants({ color, animated }))}
        aria-hidden="true"
      />
      {children}
    </span>
  );
}

export default BadgeDot;
