import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeOnlineVariants = cva(
  [
    "inline-flex items-center gap-1.5 font-medium tracking-wide",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      status: {
        online: "text-emerald-600 dark:text-emerald-400",
        offline: "text-primary-400 dark:text-primary-500",
        away: "text-amber-600 dark:text-amber-400",
        busy: "text-red-600 dark:text-red-400",
      },
      size: {
        sm: "text-xs",
        md: "text-xs",
      },
    },
    defaultVariants: {
      status: "online",
      size: "md",
    },
  }
);

const dotColors: Record<string, string> = {
  online: "bg-emerald-500 dark:bg-emerald-400",
  offline: "bg-primary-300 dark:bg-primary-600",
  away: "bg-amber-500 dark:bg-amber-400",
  busy: "bg-red-500 dark:bg-red-400",
};

type BadgeOnlineProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeOnlineVariants>;

function BadgeOnline({
  className,
  status,
  size,
  children,
  ...props
}: BadgeOnlineProps) {
  const key = status ?? "online";
  const isPulsing = key === "online";

  return (
    <span
      data-testid="badge"
      className={cn(badgeOnlineVariants({ status, size }), className)}
      {...props}
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        {isPulsing && (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              dotColors[key]
            )}
          />
        )}
        <span
          className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", dotColors[key])}
        />
      </span>
      {children}
    </span>
  );
}

export default BadgeOnline;
