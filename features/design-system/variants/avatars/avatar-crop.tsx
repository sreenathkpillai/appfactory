import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarCropProps = {
  src?: string;
  name: string;
  editing?: boolean;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const AvatarCrop = React.forwardRef<HTMLDivElement, AvatarCropProps>(
  ({ src, name, editing = false, size = "lg", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-crop"
        className={cn("relative inline-flex", sizeClasses[size], className)}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />

        {editing && (
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 rounded-full",
              "border-2 border-dashed border-primary-500 dark:border-primary-400",
              "animate-[spin_8s_linear_infinite]",
            )}
          >
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-400" />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-400" />
            <span className="absolute top-1/2 -left-1 -translate-y-1/2 h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-400" />
            <span className="absolute top-1/2 -right-1 -translate-y-1/2 h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-400" />
          </div>
        )}
      </div>
    );
  },
);

AvatarCrop.displayName = "AvatarCrop";

export default AvatarCrop;
export { type AvatarCropProps };
