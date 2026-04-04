"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarTooltipProps = {
  src?: string;
  name: string;
  size?: AvatarSize;
  className?: string;
};

const AvatarTooltip = React.forwardRef<HTMLDivElement, AvatarTooltipProps>(
  ({ src, name, size = "md", className }, ref) => {
    const [visible, setVisible] = React.useState(false);

    return (
      <div
        ref={ref}
        data-testid="avatar-tooltip"
        className={cn("relative inline-flex", className)}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />

        <span
          role="tooltip"
          className={cn(
            "absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-30",
            "whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium",
            "bg-primary-800 dark:bg-primary-200",
            "text-primary-100 dark:text-primary-900",
            "shadow-sm pointer-events-none select-none",
            "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            visible ? "scale-100 opacity-100" : "scale-95 opacity-0",
          )}
        >
          {name}
        </span>
      </div>
    );
  },
);

AvatarTooltip.displayName = "AvatarTooltip";

export default AvatarTooltip;
export { type AvatarTooltipProps };
