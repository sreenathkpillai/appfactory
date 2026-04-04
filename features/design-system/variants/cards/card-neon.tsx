import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Card (root) — neon glow border that pulses gently                 */
/* ------------------------------------------------------------------ */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "relative rounded-2xl p-px overflow-hidden",
      "bg-primary-950 dark:bg-primary-950",
      "transition-all duration-500",
      "[transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
      "hover:scale-[1.01]",
      className,
    )}
    {...props}
  >
    {/* Neon glow border */}
    <div
      aria-hidden
      className="absolute inset-0 rounded-2xl opacity-70 hover:opacity-100 transition-opacity duration-500"
      style={{
        background:
          "linear-gradient(135deg, var(--color-tertiary-400, oklch(0.75 0.18 180)), var(--color-primary-400, oklch(0.7 0.12 260)))",
        animation: "neon-pulse 2.5s ease-in-out infinite",
      }}
    />
    {/* Inner card body */}
    <div className="relative rounded-[calc(1rem-1px)] bg-primary-950 dark:bg-primary-950 h-full">
      {children}
    </div>
    <style
      dangerouslySetInnerHTML={{
        __html: `
          @keyframes neon-pulse {
            0%, 100% { opacity: 0.6; filter: blur(0px); }
            50% { opacity: 1; filter: blur(1px); }
          }
        `,
      }}
    />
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
      "text-lg font-semibold tracking-tight text-primary-50",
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
    className={cn("text-sm text-primary-400", className)}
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
