"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — animated rotating gradient border on hover          */
/* ------------------------------------------------------------------ */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <div
      ref={ref}
      data-testid="card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative rounded-2xl p-px overflow-hidden",
        "transition-all duration-500",
        "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
        className,
      )}
      {...props}
    >
      {/* Rotating gradient border layer */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 rounded-2xl transition-opacity duration-500",
          isHovered ? "opacity-100" : "opacity-0",
        )}
        style={{
          background:
            "conic-gradient(from var(--border-angle, 0deg), var(--color-primary-400, oklch(0.7 0.12 260)), var(--color-accent-400, oklch(0.75 0.14 150)), var(--color-primary-300, oklch(0.78 0.1 260)), var(--color-accent-500, oklch(0.65 0.16 150)), var(--color-primary-400, oklch(0.7 0.12 260)))",
          animation: isHovered ? "spotlight-spin 3s linear infinite" : "none",
        }}
      />

      {/* Static border for dormant state */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 rounded-2xl transition-opacity duration-500",
          "border border-primary-200/60 dark:border-primary-700/40",
          isHovered ? "opacity-0" : "opacity-100",
        )}
      />

      {/* Inner content area — clips the border effect */}
      <div
        className={cn(
          "relative rounded-[calc(1rem-1px)] h-full",
          "bg-white dark:bg-primary-900",
        )}
      >
        {children}
      </div>

      {/* Keyframes injected once via style tag */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @property --border-angle {
              syntax: "<angle>";
              initial-value: 0deg;
              inherits: false;
            }
            @keyframes spotlight-spin {
              to { --border-angle: 360deg; }
            }
          `,
        }}
      />
    </div>
  );
});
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
