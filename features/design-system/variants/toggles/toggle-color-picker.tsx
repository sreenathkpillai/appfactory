"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check } from "@phosphor-icons/react";

type ColorOption = {
  value: string;
  label: string;
  className: string;
};

type ToggleColorPickerProps = {
  colors: ColorOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

const defaultColors: ColorOption[] = [
  { value: "primary", label: "Primary", className: "bg-primary-500" },
  { value: "secondary", label: "Secondary", className: "bg-secondary-500" },
  { value: "tertiary", label: "Tertiary", className: "bg-tertiary-500" },
  { value: "accent-warm", label: "Warm", className: "bg-tertiary-400" },
  { value: "accent-cool", label: "Cool", className: "bg-secondary-400" },
];

const ToggleColorPicker = React.forwardRef<HTMLDivElement, ToggleColorPickerProps>(
  ({ colors = defaultColors, value, onChange, disabled, className }, ref) => {
    return (
      <div
        ref={ref}
        role="radiogroup"
        data-testid="toggle-color-picker"
        className={cn(
          "inline-flex items-center gap-3",
          disabled && "opacity-60 cursor-not-allowed",
          className,
        )}
      >
        {colors.map((color) => (
          <button
            key={color.value}
            type="button"
            role="radio"
            aria-checked={value === color.value}
            aria-label={color.label}
            disabled={disabled}
            onClick={() => onChange(color.value)}
            className={cn(
              "relative h-8 w-8 rounded-full flex items-center justify-center",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:ring-offset-2",
              "focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
              "transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "hover:scale-110",
              value === color.value && "scale-110 ring-2 ring-primary-300 dark:ring-primary-600",
              color.className,
            )}
          >
            <Check
              weight="bold"
              className={cn(
                "h-4 w-4 text-primary-50 transition-all duration-300",
                value === color.value ? "scale-100 opacity-100" : "scale-0 opacity-0",
              )}
            />
          </button>
        ))}
      </div>
    );
  },
);

ToggleColorPicker.displayName = "ToggleColorPicker";

export default ToggleColorPicker;
export { type ToggleColorPickerProps, type ColorOption };
