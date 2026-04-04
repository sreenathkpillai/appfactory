"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type RangeInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  showValue?: boolean;
};

const RangeInput = React.forwardRef<HTMLInputElement, RangeInputProps>(
  ({ className, id, label, showValue = true, min = 0, max = 100, disabled, value, defaultValue, ...props }, ref) => {
    const [current, setCurrent] = React.useState(Number(value ?? defaultValue ?? min));

    React.useEffect(() => {
      if (value !== undefined) setCurrent(Number(value));
    }, [value]);

    const pct = ((current - Number(min)) / (Number(max) - Number(min))) * 100;

    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="text-sm font-medium text-primary-700 dark:text-primary-300">
            {label}
          </label>
          {showValue && (
            <span className="rounded-md bg-tertiary-100 px-2 py-0.5 text-xs font-semibold text-tertiary-700 dark:bg-tertiary-900 dark:text-tertiary-300">
              {current}
            </span>
          )}
        </div>
        <div className="relative py-2" data-testid="range-input">
          <input
            ref={ref}
            id={id}
            type="range"
            disabled={disabled}
            min={min}
            max={max}
            value={current}
            onChange={(e) => {
              setCurrent(Number(e.target.value));
              props.onChange?.(e);
            }}
            className={cn(
              "w-full cursor-pointer appearance-none bg-transparent outline-none",
              "[&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full",
              "[&::-webkit-slider-runnable-track]:bg-primary-200 [&::-webkit-slider-runnable-track]:dark:bg-primary-700",
              "[&::-webkit-slider-thumb]:mt-[-4px] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5",
              "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full",
              "[&::-webkit-slider-thumb]:bg-tertiary-500 [&::-webkit-slider-thumb]:shadow-md",
              "[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-200",
              "[&::-webkit-slider-thumb]:hover:scale-110",
              "[&::-webkit-slider-thumb]:ring-2 [&::-webkit-slider-thumb]:ring-tertiary-500/30",
              "[&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full",
              "[&::-moz-range-track]:bg-primary-200 [&::-moz-range-track]:dark:bg-primary-700",
              "[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full",
              "[&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-tertiary-500",
              disabled && "opacity-60 cursor-not-allowed",
              className,
            )}
            {...props}
          />
          <div
            className="pointer-events-none absolute top-2 left-0 h-2 rounded-full bg-tertiary-500/40"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  },
);

RangeInput.displayName = "RangeInput";

export default RangeInput;
export { type RangeInputProps };
