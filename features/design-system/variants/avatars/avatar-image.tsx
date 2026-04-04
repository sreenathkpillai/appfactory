"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarInitials, { type AvatarSize } from "./avatar-initials";

type AvatarImageProps = {
  src?: string;
  alt: string;
  name: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const AvatarImage = React.forwardRef<HTMLDivElement, AvatarImageProps>(
  ({ src, alt, name, size = "md", className }, ref) => {
    const [status, setStatus] = React.useState<"loading" | "loaded" | "error">(
      src ? "loading" : "error",
    );

    React.useEffect(() => {
      setStatus(src ? "loading" : "error");
    }, [src]);

    if (status === "error" || !src) {
      return (
        <AvatarInitials
          name={name}
          size={size}
          className={className}
        />
      );
    }

    return (
      <div
        ref={ref}
        data-testid="avatar-image"
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full",
          "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:ring-2 hover:ring-primary-500/30",
          sizeClasses[size],
          className,
        )}
      >
        {status === "loading" && (
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 rounded-full",
              "bg-primary-200 dark:bg-primary-700",
              "animate-pulse",
            )}
          />
        )}

        <img
          src={src}
          alt={alt}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          className={cn(
            "h-full w-full rounded-full object-cover",
            "transition-opacity duration-300",
            status === "loaded" ? "opacity-100" : "opacity-0",
          )}
        />
      </div>
    );
  },
);

AvatarImage.displayName = "AvatarImage";

export default AvatarImage;
export { type AvatarImageProps };
