import * as React from "react";
import { cn } from "@/lib/utils";

const shimmerStyle = (delay = 0) => ({
  backgroundImage: "linear-gradient(90deg, transparent 0%, var(--color-primary-100, rgba(255,255,255,0.07)) 50%, transparent 100%)",
  backgroundSize: "200% 100%",
  animation: `shimmer 1.8s ease-in-out ${delay}s infinite`,
});

/* Card (root) — loading skeleton with shimmer animation */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "rounded-2xl overflow-hidden",
      "bg-primary-50 dark:bg-primary-900",
      "border border-primary-200/40 dark:border-primary-700/30",
      className,
    )}
    {...props}
  >
    {children}
    <style dangerouslySetInnerHTML={{ __html: "@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}" }} />
  </div>
));
Card.displayName = "Card";

/* CardHeader — skeleton header block */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-6 pt-6 pb-0 space-y-2", className)} {...props}>
    <div className="h-4 w-3/5 rounded-md bg-primary-200/60 dark:bg-primary-700/40" style={shimmerStyle()} />
    <div className="h-3 w-2/5 rounded-md bg-primary-200/40 dark:bg-primary-700/30" style={shimmerStyle(0.15)} />
  </div>
));
CardHeader.displayName = "CardHeader";

/* CardTitle — single shimmer line */

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3 ref={ref} className={cn("h-5 w-3/4 rounded-md bg-primary-200/60 dark:bg-primary-700/40", className)} style={shimmerStyle()} {...props} />
));
CardTitle.displayName = "CardTitle";

/* CardDescription — narrower shimmer line */

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("h-3 w-1/2 rounded-md bg-primary-200/40 dark:bg-primary-700/30", className)} style={shimmerStyle(0.15)} {...props} />
));
CardDescription.displayName = "CardDescription";

/* CardContent — skeleton body lines */

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-6 py-4 space-y-3", className)} {...props}>
    {[1, 0.85, 0.7].map((w, i) => (
      <div
        key={i}
        className="h-3 rounded-md bg-primary-200/40 dark:bg-primary-700/30"
        style={{ width: `${w * 100}%`, ...shimmerStyle(0.1 * i) }}
      />
    ))}
  </div>
));
CardContent.displayName = "CardContent";

/* CardFooter */

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-6 pb-6 pt-0 flex items-center gap-3", className)} {...props} />
));
CardFooter.displayName = "CardFooter";

/* Exports */

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export default Card;
