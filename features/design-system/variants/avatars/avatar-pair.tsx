import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarPairProps = {
  primary: { name: string; src?: string };
  secondary: { name: string; src?: string };
  size?: AvatarSize;
  className?: string;
};

const AvatarPair = React.forwardRef<HTMLDivElement, AvatarPairProps>(
  ({ primary, secondary, size = "sm", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-pair"
        aria-label={`${primary.name} and ${secondary.name}`}
        className={cn("relative inline-flex", className)}
      >
        <div className="relative z-10 rounded-full ring-2 ring-primary-50 dark:ring-primary-950">
          <AvatarImage
            src={primary.src}
            alt={primary.name}
            name={primary.name}
            size={size}
          />
        </div>
        <div className="relative -ml-3 rounded-full ring-2 ring-primary-50 dark:ring-primary-950">
          <AvatarImage
            src={secondary.src}
            alt={secondary.name}
            name={secondary.name}
            size={size}
          />
        </div>
      </div>
    );
  },
);

AvatarPair.displayName = "AvatarPair";

export default AvatarPair;
export { type AvatarPairProps };
