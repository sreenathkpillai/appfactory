"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { UploadSimple } from "@phosphor-icons/react";
import type { AvatarSize } from "./avatar-initials";

type AvatarUploadProps = {
  onUpload?: (file: File) => void;
  accept?: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const AvatarUpload = React.forwardRef<HTMLDivElement, AvatarUploadProps>(
  ({ onUpload, accept = "image/*", size = "lg", className }, ref) => {
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && onUpload) onUpload(file);
    };

    return (
      <div ref={ref} data-testid="avatar-upload" className={cn("inline-flex", className)}>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="Upload avatar"
          className={cn(
            "flex items-center justify-center rounded-full",
            "border-2 border-dashed border-primary-300 dark:border-primary-600",
            "text-primary-400 dark:text-primary-500",
            "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
            "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            "hover:border-primary-500 dark:hover:border-primary-400",
            "hover:text-primary-600 dark:hover:text-primary-300",
            "hover:scale-105 cursor-pointer",
            sizeClasses[size],
          )}
        >
          <UploadSimple weight="bold" className="h-5 w-5" />
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="sr-only"
          tabIndex={-1}
        />
      </div>
    );
  },
);

AvatarUpload.displayName = "AvatarUpload";

export default AvatarUpload;
export { type AvatarUploadProps };
