import * as React from "react";
import { cn } from "@/lib/utils";
import type { AvatarSize } from "./avatar-initials";

type AvatarPlaceholderProps = {
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const AvatarPlaceholder = React.forwardRef<HTMLDivElement, AvatarPlaceholderProps>(
  ({ size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-placeholder"
        aria-label="User placeholder"
        className={cn(
          "inline-flex items-center justify-center rounded-full",
          "bg-primary-100 dark:bg-primary-800",
          "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:scale-[1.05]",
          sizeClasses[size],
          className,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="h-[60%] w-[60%] text-primary-400 dark:text-primary-500"
        >
          <circle cx="12" cy="8" r="4" fill="currentColor" />
          <path
            d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6"
            fill="currentColor"
          />
        </svg>
      </div>
    );
  },
);

AvatarPlaceholder.displayName = "AvatarPlaceholder";

export default AvatarPlaceholder;
export { type AvatarPlaceholderProps };
