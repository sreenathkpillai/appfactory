"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarBadgeProps = {
  src?: string;
  name: string;
  count: number;
  size?: AvatarSize;
  className?: string;
};

const AvatarBadge = React.forwardRef<HTMLDivElement, AvatarBadgeProps>(
  ({ src, name, count, size = "md", className }, ref) => {
    const display = count > 99 ? "99+" : String(count);

    return (
      <div
        ref={ref}
        data-testid="avatar-badge"
        className={cn("relative inline-flex", className)}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />

        {count > 0 && (
          <span
            aria-label={`${count} notifications`}
            className={cn(
              "absolute -top-1 -right-1 inline-flex items-center justify-center",
              "min-w-[1.25rem] h-5 px-1 rounded-full text-[10px] font-bold",
              "bg-secondary-500 dark:bg-secondary-400 text-primary-50",
              "border-2 border-primary-50 dark:border-primary-950",
              "transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "animate-[scaleIn_300ms_cubic-bezier(0.16,1,0.3,1)]",
            )}
          >
            {display}
          </span>
        )}
      </div>
    );
  },
);

AvatarBadge.displayName = "AvatarBadge";

export default AvatarBadge;
export { type AvatarBadgeProps };
