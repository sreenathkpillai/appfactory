import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarRingProps = {
  src?: string;
  name: string;
  ringColor?: string;
  size?: AvatarSize;
  className?: string;
};

const AvatarRing = React.forwardRef<HTMLDivElement, AvatarRingProps>(
  ({ src, name, ringColor = "ring-primary-500 dark:ring-primary-400", size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-ring"
        className={cn(
          "inline-flex rounded-full ring-2 ring-offset-2",
          "ring-offset-primary-50 dark:ring-offset-primary-950",
          "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:ring-offset-4",
          ringColor,
          className,
        )}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />
      </div>
    );
  },
);

AvatarRing.displayName = "AvatarRing";

export default AvatarRing;
export { type AvatarRingProps };
