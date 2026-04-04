import * as React from "react";
import { cn } from "@/lib/utils";
import { User } from "@phosphor-icons/react";
import type { AvatarSize } from "./avatar-initials";

type AvatarIconProps = {
  icon?: React.ReactNode;
  label?: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, { container: string; icon: string }> = {
  sm: { container: "h-8 w-8", icon: "h-4 w-4" },
  md: { container: "h-10 w-10", icon: "h-5 w-5" },
  lg: { container: "h-12 w-12", icon: "h-6 w-6" },
};

const AvatarIcon = React.forwardRef<HTMLDivElement, AvatarIconProps>(
  ({ icon, label = "User", size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-icon"
        aria-label={label}
        className={cn(
          "inline-flex items-center justify-center rounded-full",
          "bg-primary-100 dark:bg-primary-800 text-primary-500 dark:text-primary-400",
          "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:scale-[1.05]",
          sizeClasses[size].container,
          className,
        )}
      >
        {icon ?? <User weight="fill" className={sizeClasses[size].icon} />}
      </div>
    );
  },
);

AvatarIcon.displayName = "AvatarIcon";

export default AvatarIcon;
export { type AvatarIconProps };
