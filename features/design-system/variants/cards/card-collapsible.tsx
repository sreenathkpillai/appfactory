"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* Card (root) — collapsible: header toggles content visibility */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "rounded-2xl overflow-hidden",
      "bg-primary-50 dark:bg-primary-900",
      "border border-primary-200/40 dark:border-primary-700/30",
      "shadow-sm shadow-primary-500/5",
      "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
      "hover:shadow-md hover:shadow-primary-500/10",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

/* CardHeader — toggle trigger */

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  expanded?: boolean;
  onToggle?: () => void;
}

const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, expanded, onToggle, children, ...props }, ref) => (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle?.(); }
      }}
      className={cn(
        "px-6 py-4 flex items-center justify-between gap-3 cursor-pointer select-none",
        "transition-colors duration-200 hover:bg-primary-100/50 dark:hover:bg-primary-800/50",
        className,
      )}
      {...props}
    >
      <div className="flex-1 min-w-0">{children}</div>
      <svg
        className={cn(
          "h-4 w-4 shrink-0 text-primary-400 dark:text-primary-500",
          "transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          expanded && "rotate-180",
        )}
        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  ),
);
CardHeader.displayName = "CardHeader";

/* CardTitle */

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("text-sm font-semibold tracking-tight text-primary-900 dark:text-primary-50", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

/* CardDescription */

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-xs text-primary-500 dark:text-primary-400", className)} {...props} />
));
CardDescription.displayName = "CardDescription";

/* CardContent — animated collapsible panel */

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  expanded?: boolean;
}

const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, expanded = true, children, ...props }, ref) => {
    const innerRef = React.useRef<HTMLDivElement>(null);
    const [height, setHeight] = React.useState<number | undefined>(expanded ? undefined : 0);
    React.useEffect(() => {
      const el = innerRef.current;
      if (!el) return;
      setHeight(expanded ? el.scrollHeight : 0);
    }, [expanded]);
    return (
      <div
        ref={ref}
        className={cn("overflow-hidden transition-[height] duration-300", className)}
        style={{ height: height !== undefined ? `${height}px` : "auto", transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)" }}
        {...props}
      >
        <div ref={innerRef} className="px-6 pb-4">{children}</div>
      </div>
    );
  },
);
CardContent.displayName = "CardContent";

/* CardFooter */

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-6 pb-4 pt-0 flex items-center gap-3", className)} {...props} />
));
CardFooter.displayName = "CardFooter";

/* Exports */

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export default Card;
