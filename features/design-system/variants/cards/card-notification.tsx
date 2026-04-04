import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — notification: colored left border by type           */
/* ------------------------------------------------------------------ */

type NotificationType = "info" | "success" | "warning" | "error";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: NotificationType;
}

const borderMap: Record<NotificationType, string> = {
  info: "border-l-primary-400 dark:border-l-primary-500",
  success: "border-l-secondary-500 dark:border-l-secondary-400",
  warning: "border-l-tertiary-500 dark:border-l-tertiary-400",
  error: "border-l-primary-600 dark:border-l-primary-400",
};

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "info", ...props }, ref) => (
    <div
      ref={ref}
      data-testid="card"
      className={cn(
        "rounded-lg",
        "bg-primary-50 dark:bg-primary-900",
        "border border-primary-200/40 dark:border-primary-700/30",
        "border-l-4",
        borderMap[variant],
        "shadow-sm shadow-primary-500/5",
        "transition-all duration-300",
        "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
        "hover:shadow-md hover:shadow-primary-500/10",
        "hover:translate-x-1",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

/* ------------------------------------------------------------------ */
/*  CardHeader — icon + title row                                     */
/* ------------------------------------------------------------------ */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-4 pt-4 pb-0 flex items-center gap-2", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

/* ------------------------------------------------------------------ */
/*  CardTitle                                                         */
/* ------------------------------------------------------------------ */

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-sm font-semibold text-primary-900 dark:text-primary-50",
      className,
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

/* ------------------------------------------------------------------ */
/*  CardDescription — timestamp                                       */
/* ------------------------------------------------------------------ */

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-[11px] tabular-nums text-primary-400 dark:text-primary-500",
      className,
    )}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

/* ------------------------------------------------------------------ */
/*  CardContent — message body                                        */
/* ------------------------------------------------------------------ */

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-4 py-3 text-sm text-primary-600 dark:text-primary-300",
      className,
    )}
    {...props}
  />
));
CardContent.displayName = "CardContent";

/* ------------------------------------------------------------------ */
/*  CardFooter                                                        */
/* ------------------------------------------------------------------ */

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-4 pb-4 pt-0 flex items-center gap-3", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

/* ------------------------------------------------------------------ */
/*  Exports                                                           */
/* ------------------------------------------------------------------ */

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export default Card;
