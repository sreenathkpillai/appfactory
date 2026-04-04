import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — timeline: dot + vertical line + content             */
/* ------------------------------------------------------------------ */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "group relative flex gap-4",
      "transition-all duration-300",
      "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
      className,
    )}
    {...props}
  >
    {/* Timeline track */}
    <div className="flex flex-col items-center shrink-0">
      <div
        className={cn(
          "h-3 w-3 rounded-full mt-1.5",
          "bg-tertiary-400 dark:bg-tertiary-500",
          "ring-4 ring-primary-50 dark:ring-primary-950",
          "transition-all duration-300",
          "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "group-hover:scale-125 group-hover:bg-tertiary-500 dark:group-hover:bg-tertiary-400",
        )}
      />
      <div className="w-px flex-1 bg-primary-200 dark:bg-primary-700" />
    </div>
    {/* Content card */}
    <div
      className={cn(
        "flex-1 min-w-0 rounded-xl mb-6 pb-1",
        "bg-primary-50 dark:bg-primary-900",
        "border border-primary-200/40 dark:border-primary-700/30",
        "shadow-sm shadow-primary-500/5",
        "transition-all duration-300",
        "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
        "group-hover:shadow-md group-hover:shadow-primary-500/10",
        "group-hover:translate-x-1",
      )}
    >
      {children}
    </div>
  </div>
));
Card.displayName = "Card";

/* ------------------------------------------------------------------ */
/*  CardHeader                                                        */
/* ------------------------------------------------------------------ */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-5 pt-4 pb-0", className)} {...props} />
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
      "text-sm font-semibold tracking-tight text-primary-900 dark:text-primary-50",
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
      "text-xs text-primary-400 dark:text-primary-500 tabular-nums",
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
  <div ref={ref} className={cn("px-5 py-3 text-sm", className)} {...props} />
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
    className={cn("px-5 pb-4 pt-0 flex items-center gap-3", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

/* ------------------------------------------------------------------ */
/*  Exports                                                           */
/* ------------------------------------------------------------------ */

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export default Card;
