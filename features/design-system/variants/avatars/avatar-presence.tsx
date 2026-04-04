import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarPresenceProps = {
  src?: string;
  name: string;
  live?: boolean;
  size?: AvatarSize;
  className?: string;
};

const AvatarPresence = React.forwardRef<HTMLDivElement, AvatarPresenceProps>(
  ({ src, name, live = false, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-presence"
        className={cn(
          "inline-flex rounded-full p-0.5",
          "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          live
            ? "ring-2 ring-tertiary-500 dark:ring-tertiary-400"
            : "ring-2 ring-secondary-400 dark:ring-secondary-500",
          className,
        )}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />
        {live && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-3 w-3"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tertiary-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-tertiary-500 border border-primary-50 dark:border-primary-950" />
          </span>
        )}
      </div>
    );
  },
);

AvatarPresence.displayName = "AvatarPresence";

export default AvatarPresence;
export { type AvatarPresenceProps };
