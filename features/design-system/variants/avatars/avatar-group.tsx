import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarItem = {
  name: string;
  src?: string;
};

type AvatarGroupProps = {
  avatars: AvatarItem[];
  max?: number;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ avatars, max = 5, size = "md", className }, ref) => {
    const visible = avatars.slice(0, max);
    const remainder = avatars.length - max;

    return (
      <div
        ref={ref}
        data-testid="avatar-group"
        className={cn("flex items-center -space-x-2", className)}
      >
        {visible.map((avatar, i) => (
          <div
            key={`${avatar.name}-${i}`}
            className={cn(
              "relative rounded-full ring-2 ring-white dark:ring-primary-950",
              "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "hover:z-10 hover:scale-[1.1]",
            )}
          >
            <AvatarImage
              src={avatar.src}
              alt={avatar.name}
              name={avatar.name}
              size={size}
            />
          </div>
        ))}

        {remainder > 0 && (
          <div
            aria-label={`${remainder} more`}
            className={cn(
              "relative z-0 inline-flex items-center justify-center rounded-full font-medium",
              "bg-primary-100 dark:bg-primary-800",
              "text-primary-600 dark:text-primary-300",
              "ring-2 ring-white dark:ring-primary-950",
              "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "hover:z-10 hover:scale-[1.1]",
              sizeClasses[size],
            )}
          >
            +{remainder}
          </div>
        )}
      </div>
    );
  },
);

AvatarGroup.displayName = "AvatarGroup";

export default AvatarGroup;
export { type AvatarGroupProps, type AvatarItem };
