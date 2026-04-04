import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — paper/parchment texture with warm tint              */
/* ------------------------------------------------------------------ */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "relative rounded-xl overflow-hidden",
      "bg-primary-50 dark:bg-primary-900",
      "border border-primary-200/50 dark:border-primary-700/40",
      "shadow-sm shadow-primary-900/5 dark:shadow-primary-950/20",
      "transition-all duration-300",
      "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
      "hover:shadow-md hover:shadow-primary-900/8",
      "hover:translate-y-[-1px]",
      className,
    )}
    {...props}
  >
    {/* Paper texture overlay */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-[0.03] dark:opacity-[0.02]"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
        backgroundSize: "150px 150px",
      }}
    />
    {/* Warm tint wash */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-gradient-to-br from-secondary-100/20 to-primary-100/10 dark:from-secondary-900/10 dark:to-primary-900/5"
    />
    <div className="relative">{children}</div>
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
