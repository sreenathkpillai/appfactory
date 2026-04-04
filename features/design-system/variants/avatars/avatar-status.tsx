"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type StatusType = "online" | "offline" | "away" | "busy";

type AvatarStatusProps = {
  src?: string;
  name: string;
  status: StatusType;
  size?: AvatarSize;
  className?: string;
};

const statusColors: Record<StatusType, string> = {
  online: "bg-tertiary-500 dark:bg-tertiary-400",
  offline: "bg-primary-300 dark:bg-primary-600",
  away: "bg-secondary-400 dark:bg-secondary-300",
  busy: "bg-secondary-600 dark:bg-secondary-500",
};

const dotSizes: Record<AvatarSize, string> = {
  sm: "h-2.5 w-2.5 border-[1.5px]",
  md: "h-3 w-3 border-2",
  lg: "h-3.5 w-3.5 border-2",
};

const AvatarStatus = React.forwardRef<HTMLDivElement, AvatarStatusProps>(
  ({ src, name, status, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-status"
        className={cn("relative inline-flex", className)}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />
        <span
          aria-label={status}
          className={cn(
            "absolute bottom-0 right-0 rounded-full",
            "border-primary-50 dark:border-primary-950",
            "transition-colors duration-300",
            dotSizes[size],
            statusColors[status],
          )}
        />
      </div>
    );
  },
);

AvatarStatus.displayName = "AvatarStatus";

export default AvatarStatus;
export { type AvatarStatusProps, type StatusType };
