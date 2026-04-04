"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarPopoverProps = {
  src?: string;
  name: string;
  subtitle?: string;
  bio?: string;
  size?: AvatarSize;
  className?: string;
};

const AvatarPopover = React.forwardRef<HTMLDivElement, AvatarPopoverProps>(
  ({ src, name, subtitle, bio, size = "md", className }, ref) => {
    const [open, setOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
      <div
        ref={ref}
        data-testid="avatar-popover"
        className={cn("relative inline-flex", className)}
      >
        <div ref={containerRef}>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30"
          >
            <AvatarImage src={src} alt={name} name={name} size={size} />
          </button>

          <div
            className={cn(
              "absolute left-1/2 -translate-x-1/2 top-full mt-2 z-30 w-56 rounded-xl",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900 shadow-lg",
              "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "origin-top",
              open ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none",
            )}
          >
            <div className="flex flex-col items-center gap-2 p-4">
              <AvatarImage src={src} alt={name} name={name} size="lg" />
              <div className="text-center">
                <p className="text-sm font-semibold text-primary-800 dark:text-primary-200">
                  {name}
                </p>
                {subtitle && (
                  <p className="text-xs text-primary-500 dark:text-primary-400">
                    {subtitle}
                  </p>
                )}
              </div>
              {bio && (
                <p className="text-xs text-primary-500 dark:text-primary-400 text-center leading-relaxed">
                  {bio}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  },
);

AvatarPopover.displayName = "AvatarPopover";

export default AvatarPopover;
export { type AvatarPopoverProps };
