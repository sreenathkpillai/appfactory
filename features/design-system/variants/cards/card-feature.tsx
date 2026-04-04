import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — feature showcase: icon top, title, description      */
/* ------------------------------------------------------------------ */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "group rounded-2xl text-center",
      "bg-primary-50 dark:bg-primary-900",
      "border border-primary-200/40 dark:border-primary-700/30",
      "shadow-sm shadow-primary-500/5",
      "transition-all duration-400",
      "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
      "hover:shadow-lg hover:shadow-tertiary-500/10",
      "hover:border-secondary-300 dark:hover:border-secondary-600",
      "hover:translate-y-[-3px]",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

/* ------------------------------------------------------------------ */
/*  CardHeader — icon container                                       */
/* ------------------------------------------------------------------ */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-6 pt-8 pb-2 flex justify-center",
      "[&>svg]:h-10 [&>svg]:w-10 [&>svg]:text-tertiary-500 dark:[&>svg]:text-tertiary-400",
      "[&>svg]:transition-transform [&>svg]:duration-300",
      "[&>svg]:[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
      "group-hover:[&>svg]:scale-110",
      className,
    )}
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
      "text-lg font-semibold tracking-tight text-primary-900 dark:text-primary-50",
      className,
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

/* ------------------------------------------------------------------ */
/*  CardDescription                                                   */
/* ------------------------------------------------------------------ */

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-sm leading-relaxed text-primary-500 dark:text-primary-400",
      className,
    )}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

/* ------------------------------------------------------------------ */
/*  CardContent                                                       */
/* ------------------------------------------------------------------ */

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-6 py-3", className)} {...props} />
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
    className={cn("px-6 pb-8 pt-0 flex justify-center gap-3", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

/* ------------------------------------------------------------------ */
/*  Exports                                                           */
/* ------------------------------------------------------------------ */

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export default Card;
