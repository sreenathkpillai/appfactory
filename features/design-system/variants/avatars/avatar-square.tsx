import * as React from "react";
import { cn } from "@/lib/utils";
import { getInitials, hashName, type AvatarSize } from "./avatar-initials";

type AvatarSquareProps = {
  src?: string;
  name: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

const bgColors = [
  "bg-primary-500 dark:bg-primary-600",
  "bg-secondary-500 dark:bg-secondary-600",
  "bg-tertiary-500 dark:bg-tertiary-600",
  "bg-primary-600 dark:bg-primary-700",
];

const AvatarSquare = React.forwardRef<HTMLDivElement, AvatarSquareProps>(
  ({ src, name, size = "md", className }, ref) => {
    const [imgError, setImgError] = React.useState(false);
    const initials = getInitials(name);
    const colorIdx = hashName(name) % bgColors.length;

    return (
      <div
        ref={ref}
        data-testid="avatar-square"
        aria-label={name}
        className={cn(
          "inline-flex items-center justify-center rounded-lg overflow-hidden",
          "font-medium text-primary-50 select-none",
          "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:scale-[1.05]",
          sizeClasses[size],
          !src || imgError ? bgColors[colorIdx] : "",
          className,
        )}
      >
        {src && !imgError ? (
          <img
            src={src}
            alt={name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          initials
        )}
      </div>
    );
  },
);

AvatarSquare.displayName = "AvatarSquare";

export default AvatarSquare;
export { type AvatarSquareProps };
