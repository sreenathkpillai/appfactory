"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleTooltipProps = {
  content: string;
  position?: "top" | "bottom" | "left" | "right";
  children: React.ReactNode;
  className?: string;
};

const positionClasses = {
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
  right: "left-full top-1/2 -translate-y-1/2 ml-2",
};

const ToggleTooltip = React.forwardRef<HTMLDivElement, ToggleTooltipProps>(
  ({ content, position = "top", children, className }, ref) => {
    const [visible, setVisible] = React.useState(false);

    return (
      <div
        ref={ref}
        data-testid="toggle-tooltip"
        className={cn("relative inline-flex", className)}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
      >
        {children}

        <span
          role="tooltip"
          className={cn(
            "absolute z-30 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium",
            "bg-primary-800 dark:bg-primary-200",
            "text-primary-100 dark:text-primary-900",
            "shadow-sm pointer-events-none select-none",
            "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            positionClasses[position],
            visible
              ? "scale-100 opacity-100"
              : "scale-95 opacity-0",
          )}
        >
          {content}
        </span>
      </div>
    );
  },
);

ToggleTooltip.displayName = "ToggleTooltip";

export default ToggleTooltip;
export { type ToggleTooltipProps };
