"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type SliderRangeProps = {
  id: string;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: [number, number];
  onChange?: (value: [number, number]) => void;
  disabled?: boolean;
};

const SliderRange = React.forwardRef<HTMLDivElement, SliderRangeProps>(
  ({ id, label, min = 0, max = 100, step = 1, value, onChange, disabled }, ref) => {
    const [range, setRange] = React.useState<[number, number]>(value ?? [min, max]);

    React.useEffect(() => { if (value) setRange(value); }, [value]);

    const pctLow = ((range[0] - min) / (max - min)) * 100;
    const pctHigh = ((range[1] - min) / (max - min)) * 100;

    const update = (idx: 0 | 1, raw: number) => {
      if (disabled) return;
      const next: [number, number] = [...range];
      next[idx] = raw;
      if (idx === 0 && raw > range[1]) next[0] = range[1];
      if (idx === 1 && raw < range[0]) next[1] = range[0];
      setRange(next);
      onChange?.(next);
    };

    const trackCn = cn(
      "w-full appearance-none bg-transparent outline-none pointer-events-none absolute top-0 left-0 h-2",
      "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none",
      "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full",
      "[&::-webkit-slider-thumb]:bg-tertiary-500 [&::-webkit-slider-thumb]:shadow-md",
      "[&::-webkit-slider-thumb]:ring-2 [&::-webkit-slider-thumb]:ring-tertiary-500/30",
      "[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-200",
      "[&::-webkit-slider-thumb]:hover:scale-110",
      "[&::-webkit-slider-thumb]:mt-[-6px]",
      "[&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-2",
      "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5",
      "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-tertiary-500",
      "[&::-moz-range-track]:bg-transparent [&::-moz-range-track]:h-2",
      disabled && "opacity-60",
    );

    return (
      <div ref={ref} className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-primary-700 dark:text-primary-300">{label}</label>
          <span className="text-xs font-semibold text-tertiary-700 dark:text-tertiary-300 rounded-md bg-tertiary-100 px-2 py-0.5 dark:bg-tertiary-900">
            {range[0]} - {range[1]}
          </span>
        </div>
        <div id={id} data-testid="slider-range-input" className="relative h-2 py-4">
          <div className="absolute top-1/2 left-0 h-2 w-full -translate-y-1/2 rounded-full bg-primary-200 dark:bg-primary-700" />
          <div
            className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-tertiary-500/40"
            style={{ left: `${pctLow}%`, width: `${pctHigh - pctLow}%` }}
          />
          <input type="range" min={min} max={max} step={step} value={range[0]} disabled={disabled} onChange={(e) => update(0, Number(e.target.value))} aria-label={`${label} minimum`} className={cn(trackCn, "z-10")} />
          <input type="range" min={min} max={max} step={step} value={range[1]} disabled={disabled} onChange={(e) => update(1, Number(e.target.value))} aria-label={`${label} maximum`} className={cn(trackCn, "z-20")} />
        </div>
      </div>
    );
  },
);

SliderRange.displayName = "SliderRange";

export default SliderRange;
export { type SliderRangeProps };
