"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* Card (root) — code snippet display with colored tokens */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="card"
    className={cn(
      "rounded-2xl overflow-hidden",
      "bg-primary-950 dark:bg-primary-950",
      "border border-primary-800/60 dark:border-primary-700/40",
      "shadow-sm shadow-primary-950/20",
      "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
      "hover:shadow-lg hover:shadow-primary-950/30 hover:border-primary-700/80",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

/* CardHeader — title bar with copy button */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = () => {
    const code = (props as Record<string, unknown>)["data-code"];
    if (typeof code === "string") {
      navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
    }
  };
  return (
    <div
      ref={ref}
      className={cn("px-4 py-3 flex items-center justify-between", "bg-primary-900/80 dark:bg-primary-900/60", "border-b border-primary-800/50 dark:border-primary-700/30", className)}
      {...props}
    >
      <div className="flex items-center gap-2">
        <div aria-hidden className="flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-primary-700" />
          <div className="h-2.5 w-2.5 rounded-full bg-primary-700" />
          <div className="h-2.5 w-2.5 rounded-full bg-primary-700" />
        </div>
        <div className="ml-2">{children}</div>
      </div>
      <button
        type="button" onClick={handleCopy}
        className={cn("text-[11px] px-2 py-1 rounded", "text-primary-400 hover:text-primary-200", "bg-primary-800/50 hover:bg-primary-800 transition-colors duration-200")}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
});
CardHeader.displayName = "CardHeader";

/* CardTitle — filename / language label */

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3 ref={ref} className={cn("text-xs font-medium text-primary-400", className)} {...props} />
));
CardTitle.displayName = "CardTitle";

/* CardDescription */

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-xs text-primary-500", className)} {...props} />
));
CardDescription.displayName = "CardDescription";

/* CardContent — code display area with token color classes */

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-5 py-4 font-mono text-sm leading-relaxed overflow-x-auto text-primary-200",
      "[&_.keyword]:text-tertiary-400 [&_.string]:text-secondary-400",
      "[&_.comment]:text-primary-600 [&_.function]:text-primary-300",
      "[&_.number]:text-tertiary-300 [&_.punctuation]:text-primary-500",
      className,
    )}
    {...props}
  />
));
CardContent.displayName = "CardContent";

/* CardFooter */

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-4 pb-3 pt-0 flex items-center gap-3 border-t border-primary-800/50 dark:border-primary-700/30", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

/* Exports */

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
export default Card;
