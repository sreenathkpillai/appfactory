import * as React from "react";
import { cn } from "@/lib/utils";
import { getInitials, hashName } from "./avatar-initials";

type AvatarCompactProps = {
  src?: string;
  name: string;
  className?: string;
};

const bgColors = [
  "bg-primary-500 dark:bg-primary-600",
  "bg-secondary-500 dark:bg-secondary-600",
  "bg-tertiary-500 dark:bg-tertiary-600",
  "bg-primary-600 dark:bg-primary-700",
];

const AvatarCompact = React.forwardRef<HTMLDivElement, AvatarCompactProps>(
  ({ src, name, className }, ref) => {
    const [imgError, setImgError] = React.useState(false);
    const initials = getInitials(name);
    const colorIdx = hashName(name) % bgColors.length;

    return (
      <div
        ref={ref}
        data-testid="avatar-compact"
        aria-label={name}
        className={cn(
          "inline-flex h-6 w-6 items-center justify-center rounded-full overflow-hidden",
          "text-[9px] font-semibold text-primary-50 select-none",
          "transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:scale-110",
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

AvatarCompact.displayName = "AvatarCompact";

export default AvatarCompact;
export { type AvatarCompactProps };
