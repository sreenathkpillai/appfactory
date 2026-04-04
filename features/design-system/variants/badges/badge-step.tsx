import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeStepVariants = cva(
  [
    "inline-flex items-center justify-center rounded-full font-bold tabular-nums",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-110",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-500 text-primary-50 dark:bg-primary-600 dark:text-primary-100",
        secondary:
          "bg-secondary-500 text-secondary-50 dark:bg-secondary-600 dark:text-secondary-100",
        tertiary:
          "bg-tertiary-500 text-tertiary-50 dark:bg-tertiary-600 dark:text-tertiary-100",
      },
      status: {
        pending:
          "opacity-40",
        active:
          "ring-2 ring-offset-2 ring-current ring-offset-primary-50 dark:ring-offset-primary-950",
        complete: "",
      },
      size: {
        sm: "h-5 w-5 text-[10px]",
        md: "h-6 w-6 text-xs",
        lg: "h-8 w-8 text-sm",
      },
    },
    defaultVariants: {
      color: "default",
      status: "active",
      size: "md",
    },
  }
);

type BadgeStepProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeStepVariants> & {
    step: number;
  };

function BadgeStep({ className, color, status, size, step, ...props }: BadgeStepProps) {
  const resolvedStatus = status ?? "active";
  const isComplete = resolvedStatus === "complete";

  return (
    <span
      data-testid="badge"
      className={cn(badgeStepVariants({ color, status, size }), className)}
      aria-label={`Step ${step}`}
      {...props}
    >
      {isComplete ? (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      ) : (
        step
      )}
    </span>
  );
}

export default BadgeStep;
