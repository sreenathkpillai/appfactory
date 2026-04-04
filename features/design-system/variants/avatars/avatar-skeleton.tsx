import * as React from "react";
import { cn } from "@/lib/utils";
import type { AvatarSize } from "./avatar-initials";

type AvatarSkeletonProps = {
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const AvatarSkeleton = React.forwardRef<HTMLDivElement, AvatarSkeletonProps>(
  ({ size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-skeleton"
        aria-hidden="true"
        className={cn(
          "inline-flex rounded-full",
          "bg-primary-200 dark:bg-primary-700",
          "animate-pulse",
          sizeClasses[size],
          className,
        )}
      />
    );
  },
);

AvatarSkeleton.displayName = "AvatarSkeleton";

export default AvatarSkeleton;
export { type AvatarSkeletonProps };
