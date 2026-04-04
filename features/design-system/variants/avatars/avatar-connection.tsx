import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarConnectionProps = {
  from: { name: string; src?: string };
  to: { name: string; src?: string };
  size?: AvatarSize;
  className?: string;
};

const AvatarConnection = React.forwardRef<HTMLDivElement, AvatarConnectionProps>(
  ({ from, to, size = "sm", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-connection"
        aria-label={`${from.name} connected to ${to.name}`}
        className={cn("inline-flex items-center gap-0", className)}
      >
        <div
          className={cn(
            "relative z-10 shrink-0",
            "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            "hover:scale-110",
          )}
        >
          <AvatarImage src={from.src} alt={from.name} name={from.name} size={size} />
        </div>

        <div className="flex items-center -mx-1">
          <div className="h-0.5 w-8 bg-primary-300 dark:bg-primary-600 relative">
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
                "h-2 w-2 rounded-full bg-primary-400 dark:bg-primary-500",
                "animate-pulse",
              )}
            />
          </div>
        </div>

        <div
          className={cn(
            "relative z-10 shrink-0",
            "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            "hover:scale-110",
          )}
        >
          <AvatarImage src={to.src} alt={to.name} name={to.name} size={size} />
        </div>
      </div>
    );
  },
);

AvatarConnection.displayName = "AvatarConnection";

export default AvatarConnection;
export { type AvatarConnectionProps };
