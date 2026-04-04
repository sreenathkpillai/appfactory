import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarStackOverlapProps = {
  avatars: { name: string; src?: string }[];
  size?: AvatarSize;
  className?: string;
};

const AvatarStackOverlap = React.forwardRef<HTMLDivElement, AvatarStackOverlapProps>(
  ({ avatars, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-stack-overlap"
        className={cn("flex items-center -space-x-3", className)}
      >
        {avatars.map((avatar, i) => (
          <div
            key={`${avatar.name}-${i}`}
            className={cn(
              "relative rounded-full ring-2 ring-primary-50 dark:ring-primary-950",
              "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "hover:z-10 hover:scale-110 hover:-translate-y-1",
            )}
            style={{ zIndex: avatars.length - i }}
          >
            <AvatarImage
              src={avatar.src}
              alt={avatar.name}
              name={avatar.name}
              size={size}
            />
          </div>
        ))}
      </div>
    );
  },
);

AvatarStackOverlap.displayName = "AvatarStackOverlap";

export default AvatarStackOverlap;
export { type AvatarStackOverlapProps };
