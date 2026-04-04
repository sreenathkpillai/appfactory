import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarFlagProps = {
  src?: string;
  name: string;
  flag: string;
  size?: AvatarSize;
  className?: string;
};

const AvatarFlag = React.forwardRef<HTMLDivElement, AvatarFlagProps>(
  ({ src, name, flag, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-flag"
        className={cn("relative inline-flex", className)}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />

        <span
          aria-label={`Country flag: ${flag}`}
          className={cn(
            "absolute -bottom-0.5 -right-0.5 flex items-center justify-center",
            "h-5 w-5 rounded-full text-xs select-none",
            "bg-primary-50 dark:bg-primary-950",
            "ring-1 ring-primary-200 dark:ring-primary-700",
            "transition-transform duration-300",
            "hover:scale-110",
          )}
        >
          {flag}
        </span>
      </div>
    );
  },
);

AvatarFlag.displayName = "AvatarFlag";

export default AvatarFlag;
export { type AvatarFlagProps };
