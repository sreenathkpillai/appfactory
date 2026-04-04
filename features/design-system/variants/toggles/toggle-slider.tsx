"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleSliderProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  disabled?: boolean;
  className?: string;
};

const ToggleSlider = React.forwardRef<HTMLDivElement, ToggleSliderProps>(
  ({ value, onChange, min = 0, max = 100, step = 1, label, disabled, className }, ref) => {
    const percent = ((value - min) / (max - min)) * 100;

    return (
      <div
        ref={ref}
        data-testid="toggle-slider"
        className={cn("flex flex-col gap-2 w-56", disabled && "opacity-60", className)}
      >
        {label && (
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
              {label}
            </span>
            <span className="text-sm tabular-nums text-primary-500 dark:text-primary-400">
              {value}
            </span>
          </div>
        )}

        <div className="relative flex items-center h-6">
          <div className="absolute h-2 w-full rounded-full bg-primary-100 dark:bg-primary-800" />
          <div
            className="absolute h-2 rounded-full bg-primary-500 dark:bg-primary-400 transition-[width] duration-150"
            style={{ width: `${percent}%` }}
          />
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(Number(e.target.value))}
            className={cn(
              "absolute w-full appearance-none bg-transparent cursor-pointer",
              "outline-none focus-visible:ring-0",
              "[&::-webkit-slider-thumb]:appearance-none",
              "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5",
              "[&::-webkit-slider-thumb]:rounded-full",
              "[&::-webkit-slider-thumb]:bg-primary-50 dark:[&::-webkit-slider-thumb]:bg-primary-100",
              "[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary-500",
              "[&::-webkit-slider-thumb]:shadow-sm",
              "[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-300",
              "[&::-webkit-slider-thumb]:hover:scale-125",
              disabled && "cursor-not-allowed",
            )}
          />
        </div>
      </div>
    );
  },
);

ToggleSlider.displayName = "ToggleSlider";

export default ToggleSlider;
export { type ToggleSliderProps };
