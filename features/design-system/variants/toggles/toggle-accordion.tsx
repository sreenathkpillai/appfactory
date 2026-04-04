"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CaretDown } from "@phosphor-icons/react";

type ToggleAccordionProps = {
  title: string;
  defaultOpen?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

const ToggleAccordion = React.forwardRef<HTMLDivElement, ToggleAccordionProps>(
  ({ title, defaultOpen = false, disabled, children, className }, ref) => {
    const [open, setOpen] = React.useState(defaultOpen);
    const contentRef = React.useRef<HTMLDivElement>(null);
    const [height, setHeight] = React.useState<number | undefined>(
      defaultOpen ? undefined : 0,
    );

    React.useEffect(() => {
      if (!contentRef.current) return;
      setHeight(open ? contentRef.current.scrollHeight : 0);
    }, [open]);

    return (
      <div
        ref={ref}
        data-testid="toggle-accordion"
        className={cn(
          "rounded-lg border border-primary-200 dark:border-primary-700",
          "overflow-hidden",
          disabled && "opacity-60",
          className,
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => !disabled && setOpen(!open)}
          className={cn(
            "flex w-full items-center justify-between px-4 py-3",
            "text-sm font-medium text-primary-700 dark:text-primary-300",
            "bg-primary-50 dark:bg-primary-900",
            "transition-colors duration-300",
            !disabled && "hover:bg-primary-100 dark:hover:bg-primary-800 cursor-pointer",
            "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500/30",
          )}
        >
          {title}
          <CaretDown
            weight="bold"
            className={cn(
              "h-4 w-4 text-primary-400 dark:text-primary-500",
              "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              open && "rotate-180",
            )}
          />
        </button>

        <div
          style={{ height }}
          className="transition-[height] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] overflow-hidden"
        >
          <div ref={contentRef} className="px-4 py-3 text-sm text-primary-600 dark:text-primary-400">
            {children}
          </div>
        </div>
      </div>
    );
  },
);

ToggleAccordion.displayName = "ToggleAccordion";

export default ToggleAccordion;
export { type ToggleAccordionProps };
