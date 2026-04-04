import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarWithNameProps = {
  src?: string;
  name: string;
  subtitle?: string;
  size?: AvatarSize;
  className?: string;
};

const AvatarWithName = React.forwardRef<HTMLDivElement, AvatarWithNameProps>(
  ({ src, name, subtitle, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-with-name"
        className={cn("inline-flex items-center gap-3", className)}
      >
        <div
          className={cn(
            "shrink-0",
            "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            "hover:scale-[1.05]",
          )}
        >
          <AvatarImage src={src} alt={name} name={name} size={size} />
        </div>

        <div className="min-w-0 flex flex-col">
          <span className="text-sm font-medium text-primary-800 dark:text-primary-200 truncate">
            {name}
          </span>
          {subtitle && (
            <span className="text-xs text-primary-500 dark:text-primary-400 truncate">
              {subtitle}
            </span>
          )}
        </div>
      </div>
    );
  },
);

AvatarWithName.displayName = "AvatarWithName";

export default AvatarWithName;
export { type AvatarWithNameProps };
