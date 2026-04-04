"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "@phosphor-icons/react";

type ToggleModalProps = {
  trigger: React.ReactNode;
  title?: string;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

const ToggleModal = React.forwardRef<HTMLDivElement, ToggleModalProps>(
  ({ trigger, title, disabled, children, className }, ref) => {
    const [open, setOpen] = React.useState(false);

    React.useEffect(() => {
      if (open) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
      return () => { document.body.style.overflow = ""; };
    }, [open]);

    return (
      <div ref={ref} data-testid="toggle-modal" className={cn("inline-block", className)}>
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setOpen(true)}
          className={cn(disabled && "opacity-60 cursor-not-allowed")}
        >
          {trigger}
        </button>

        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-primary-950/40 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]"
              onClick={() => setOpen(false)}
            />

            <div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className={cn(
                "relative z-10 w-full max-w-md rounded-xl",
                "border border-primary-200 dark:border-primary-700",
                "bg-primary-50 dark:bg-primary-900 shadow-xl",
                "animate-[scaleIn_300ms_cubic-bezier(0.16,1,0.3,1)]",
              )}
            >
              {title && (
                <div className="flex items-center justify-between px-5 pt-5">
                  <h2 className="text-lg font-semibold text-primary-800 dark:text-primary-200">
                    {title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-full p-1 text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors"
                  >
                    <X weight="bold" className="h-5 w-5" />
                  </button>
                </div>
              )}

              <div className="p-5 text-sm text-primary-600 dark:text-primary-400">
                {children}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  },
);

ToggleModal.displayName = "ToggleModal";

export default ToggleModal;
export { type ToggleModalProps };
