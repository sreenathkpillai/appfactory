import * as React from "react";
import { cn } from "@/lib/utils";
import { getInitials, hashName, type AvatarSize } from "./avatar-initials";

type AvatarGradientProps = {
  name: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

const gradients = [
  "from-primary-400 to-secondary-500",
  "from-secondary-400 to-tertiary-500",
  "from-tertiary-400 to-primary-500",
  "from-primary-500 to-tertiary-400",
  "from-secondary-500 to-primary-400",
];

const AvatarGradient = React.forwardRef<HTMLDivElement, AvatarGradientProps>(
  ({ name, size = "md", className }, ref) => {
    const initials = getInitials(name);
    const gradIdx = hashName(name) % gradients.length;

    return (
      <div
        ref={ref}
        data-testid="avatar-gradient"
        aria-label={name}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-semibold text-primary-50 select-none",
          "bg-gradient-to-br",
          "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:scale-[1.05]",
          sizeClasses[size],
          gradients[gradIdx],
          className,
        )}
      >
        {initials}
      </div>
    );
  },
);

AvatarGradient.displayName = "AvatarGradient";

export default AvatarGradient;
export { type AvatarGradientProps };
