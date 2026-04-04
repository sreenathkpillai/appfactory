import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarVerticalStackProps = {
  avatars: { name: string; src?: string }[];
  size?: AvatarSize;
  className?: string;
};

const AvatarVerticalStack = React.forwardRef<HTMLDivElement, AvatarVerticalStackProps>(
  ({ avatars, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-vertical-stack"
        className={cn("flex flex-col items-center -space-y-2", className)}
      >
        {avatars.map((avatar, i) => (
          <div
            key={`${avatar.name}-${i}`}
            className={cn(
              "relative rounded-full ring-2 ring-primary-50 dark:ring-primary-950",
              "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "hover:z-10 hover:scale-110",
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

AvatarVerticalStack.displayName = "AvatarVerticalStack";

export default AvatarVerticalStack;
export { type AvatarVerticalStackProps };
