"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Eye, EyeSlash } from "@phosphor-icons/react";

type TogglePasswordVisProps = {
  visible: boolean;
  onChange: (visible: boolean) => void;
  disabled?: boolean;
  className?: string;
};

const TogglePasswordVis = React.forwardRef<HTMLButtonElement, TogglePasswordVisProps>(
  ({ visible, onChange, disabled, className }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        disabled={disabled}
        data-testid="toggle-password-vis"
        onClick={() => !disabled && onChange(!visible)}
        className={cn(
          "inline-flex items-center justify-center rounded-md p-2",
          "text-primary-400 dark:text-primary-500",
          "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
          "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          disabled
            ? "opacity-60 cursor-not-allowed"
            : "hover:text-primary-600 dark:hover:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800 cursor-pointer",
          className,
        )}
      >
        {visible ? (
          <EyeSlash weight="duotone" className="h-5 w-5" />
        ) : (
          <Eye weight="duotone" className="h-5 w-5" />
        )}
      </button>
    );
  },
);

TogglePasswordVis.displayName = "TogglePasswordVis";

export default TogglePasswordVis;
export { type TogglePasswordVisProps };
