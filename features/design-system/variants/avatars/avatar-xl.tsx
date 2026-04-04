"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { getInitials, hashName } from "./avatar-initials";

type AvatarXlProps = {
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

const AvatarXl = React.forwardRef<HTMLDivElement, AvatarXlProps>(
  ({ src, name, className }, ref) => {
    const [imgError, setImgError] = React.useState(false);
    const initials = getInitials(name);
    const colorIdx = hashName(name) % bgColors.length;

    return (
      <div
        ref={ref}
        data-testid="avatar-xl"
        aria-label={name}
        className={cn(
          "inline-flex h-20 w-20 items-center justify-center rounded-full overflow-hidden",
          "text-2xl font-semibold text-primary-50 select-none",
          "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:scale-[1.04]",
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

AvatarXl.displayName = "AvatarXl";

export default AvatarXl;
export { type AvatarXlProps };
