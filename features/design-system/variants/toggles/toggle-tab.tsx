"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleTabProps = {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

const ToggleTab = React.forwardRef<HTMLDivElement, ToggleTabProps>(
  ({ options, value, onChange, disabled, className }, ref) => {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [underline, setUnderline] = React.useState({ left: 0, width: 0 });

    React.useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const idx = options.indexOf(value);
      const btn = el.children[idx] as HTMLElement | undefined;
      if (btn) {
        setUnderline({ left: btn.offsetLeft, width: btn.offsetWidth });
      }
    }, [value, options]);

    return (
      <div
        ref={ref}
        data-testid="toggle-tab"
        className={cn(
          "relative inline-flex border-b-2 border-primary-100 dark:border-primary-800",
          disabled && "opacity-60 cursor-not-allowed",
          className,
        )}
      >
        <div ref={containerRef} className="flex">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={disabled}
              onClick={() => onChange(opt)}
              className={cn(
                "px-4 py-2 text-sm font-medium select-none",
                "transition-colors duration-300",
                value === opt
                  ? "text-primary-600 dark:text-primary-300"
                  : "text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-300",
              )}
            >
              {opt}
            </button>
          ))}
        </div>

        <span
          aria-hidden="true"
          className="absolute bottom-0 h-0.5 bg-primary-500 dark:bg-primary-400 transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]"
          style={{ left: underline.left, width: underline.width }}
        />
      </div>
    );
  },
);

ToggleTab.displayName = "ToggleTab";

export default ToggleTab;
export { type ToggleTabProps };
