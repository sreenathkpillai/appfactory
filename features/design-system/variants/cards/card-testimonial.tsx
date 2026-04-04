import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — testimonial: quote mark, text, avatar + name       */
/* ------------------------------------------------------------------ */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "relative rounded-2xl",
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
  >
    {/* Decorative quote mark */}
    <div
      aria-hidden
      className="absolute top-4 left-5 text-5xl leading-none font-serif text-tertiary-300/40 dark:text-tertiary-600/30 select-none"
    >
      &ldquo;
    </div>
    {children}
  </div>
));
Card.displayName = "Card";

/* ------------------------------------------------------------------ */
/*  CardHeader — quote text area                                      */
/* ------------------------------------------------------------------ */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-6 pt-10 pb-0", className)} {...props} />
));
CardHeader.displayName = "CardHeader";

/* ------------------------------------------------------------------ */
/*  CardTitle — author name                                           */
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
/*  CardDescription — author role                                     */
/* ------------------------------------------------------------------ */

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-xs text-primary-400 dark:text-primary-500", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

/* ------------------------------------------------------------------ */
/*  CardContent — quote body                                          */
/* ------------------------------------------------------------------ */

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-6 py-4 text-sm italic leading-relaxed text-primary-700 dark:text-primary-300",
      className,
    )}
    {...props}
  />
));
CardContent.displayName = "CardContent";

/* ------------------------------------------------------------------ */
/*  CardFooter — avatar + attribution                                 */
/* ------------------------------------------------------------------ */

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-6 pb-6 pt-2 flex items-center gap-3",
      "border-t border-primary-100 dark:border-primary-800",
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
