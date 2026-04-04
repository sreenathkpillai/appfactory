import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — dashboard metric: icon, label, value, sparkline     */
/* ------------------------------------------------------------------ */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "group rounded-2xl",
      "bg-primary-50 dark:bg-primary-900",
      "border border-primary-200/40 dark:border-primary-700/30",
      "shadow-sm shadow-primary-500/5",
      "transition-all duration-300",
      "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
      "hover:shadow-md hover:shadow-primary-500/10",
      "hover:translate-y-[-2px]",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

/* ------------------------------------------------------------------ */
/*  CardHeader — icon + label row                                     */
/* ------------------------------------------------------------------ */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-5 pt-5 pb-1 flex items-center gap-2",
      "[&>svg]:h-4 [&>svg]:w-4 [&>svg]:text-primary-400 dark:[&>svg]:text-primary-500",
      className,
    )}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

/* ------------------------------------------------------------------ */
/*  CardTitle — metric value (big number)                             */
/* ------------------------------------------------------------------ */

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-bold tabular-nums text-primary-900 dark:text-primary-50",
      className,
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

/* ------------------------------------------------------------------ */
/*  CardDescription — metric label                                    */
/* ------------------------------------------------------------------ */

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-xs font-medium uppercase tracking-wider text-primary-400 dark:text-primary-500",
      className,
    )}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

/* ------------------------------------------------------------------ */
/*  CardContent — sparkline / chart area                              */
/* ------------------------------------------------------------------ */

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-5 py-2 flex items-end justify-between gap-4",
      "[&>svg]:h-8 [&>svg]:flex-1 [&>svg]:text-tertiary-400/60 dark:[&>svg]:text-tertiary-500/40",
      "[&>svg]:transition-colors [&>svg]:duration-300",
      "group-hover:[&>svg]:text-tertiary-400 dark:group-hover:[&>svg]:text-tertiary-500",
      className,
    )}
    {...props}
  />
));
CardContent.displayName = "CardContent";

/* ------------------------------------------------------------------ */
/*  CardFooter — percentage change badge area                         */
/* ------------------------------------------------------------------ */

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-5 pb-5 pt-1 flex items-center gap-2 text-xs",
      className,
    )}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

/* ------------------------------------------------------------------ */
/*  Exports                                                           */
/* ------------------------------------------------------------------ */

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export default Card;
