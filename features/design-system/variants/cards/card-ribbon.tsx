import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — corner ribbon/badge decoration                      */
/* ------------------------------------------------------------------ */

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  ribbonText?: string;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, ribbonText = "New", ...props }, ref) => (
    <div
      ref={ref}
      data-testid="card"
      className={cn(
        "relative rounded-2xl overflow-hidden",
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
      {/* Corner ribbon */}
      <div
        aria-hidden
        className={cn(
          "absolute -right-8 top-4 z-10 rotate-45",
          "w-28 py-1 text-center",
          "bg-tertiary-500 dark:bg-tertiary-600",
          "text-[10px] font-bold uppercase tracking-widest text-primary-50",
          "shadow-sm shadow-tertiary-700/20",
        )}
      >
        {ribbonText}
      </div>
      {children}
    </div>
  ),
);
Card.displayName = "Card";

/* ------------------------------------------------------------------ */
/*  CardHeader                                                        */
/* ------------------------------------------------------------------ */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-6 pt-6 pb-0", className)} {...props} />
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
    className={cn("text-sm text-primary-500 dark:text-primary-400", className)}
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
  <div ref={ref} className={cn("px-6 py-4", className)} {...props} />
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
    className={cn("px-6 pb-6 pt-0 flex items-center gap-3", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

/* ------------------------------------------------------------------ */
/*  Exports                                                           */
/* ------------------------------------------------------------------ */

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export default Card;
