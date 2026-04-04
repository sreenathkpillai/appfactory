"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Camera } from "@phosphor-icons/react";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarEditableProps = {
  src?: string;
  name: string;
  onEdit?: () => void;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const AvatarEditable = React.forwardRef<HTMLDivElement, AvatarEditableProps>(
  ({ src, name, onEdit, size = "lg", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-editable"
        className={cn("group relative inline-flex cursor-pointer", sizeClasses[size], className)}
        onClick={onEdit}
        role="button"
        tabIndex={0}
        aria-label={`Edit ${name} photo`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onEdit?.();
          }
        }}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />

        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center rounded-full",
            "bg-primary-950/50 opacity-0 group-hover:opacity-100",
            "transition-opacity duration-300",
          )}
        >
          <Camera weight="fill" className="h-5 w-5 text-primary-50" />
        </div>
      </div>
    );
  },
);

AvatarEditable.displayName = "AvatarEditable";

export default AvatarEditable;
export { type AvatarEditableProps };
