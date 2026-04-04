"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type TogglePillGroupProps = {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

const TogglePillGroup = React.forwardRef<HTMLDivElement, TogglePillGroupProps>(
  ({ options, value, onChange, disabled, className }, ref) => {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [indicatorStyle, setIndicatorStyle] = React.useState({ left: 0, width: 0 });

    React.useEffect(() => {
      const container = containerRef.current;
      if (!container) return;
      const idx = options.indexOf(value);
      const btn = container.children[1]?.children[idx] as HTMLElement | undefined;
      if (btn) {
        setIndicatorStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
      }
    }, [value, options]);

    return (
      <div
        ref={ref}
        data-testid="toggle-pill-group"
        className={cn(
          "inline-flex rounded-full bg-primary-100 dark:bg-primary-800 p-1",
          disabled && "opacity-60 cursor-not-allowed",
          className,
        )}
      >
        <div ref={containerRef} className="relative inline-flex">
          <span
            aria-hidden="true"
            className="absolute top-0 h-full rounded-full bg-primary-500 dark:bg-primary-400 shadow-sm transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]"
            style={{ left: indicatorStyle.left, width: indicatorStyle.width }}
          />
          <div className="relative flex">
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={disabled}
                onClick={() => onChange(opt)}
                className={cn(
                  "relative z-10 px-4 py-1.5 text-sm font-medium rounded-full select-none",
                  "transition-colors duration-300",
                  value === opt
                    ? "text-primary-50"
                    : "text-primary-600 dark:text-primary-300 hover:text-primary-800 dark:hover:text-primary-100",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  },
);

TogglePillGroup.displayName = "TogglePillGroup";

export default TogglePillGroup;
export { type TogglePillGroupProps };
