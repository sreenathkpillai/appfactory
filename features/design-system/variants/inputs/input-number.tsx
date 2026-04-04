import * as React from "react";
import { cn } from "@/lib/utils";

type NumberInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  error?: string;
  step?: number;
};

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className, id, label, error, disabled, step = 1, min, max, value, onChange, ...props }, ref) => {
    const errorId = `${id}-error`;
    const innerRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => innerRef.current!);

    const nudge = (dir: 1 | -1) => {
      const el = innerRef.current;
      if (!el || disabled) return;
      const current = parseFloat(el.value) || 0;
      const next = current + step * dir;
      if (min !== undefined && next < Number(min)) return;
      if (max !== undefined && next > Number(max)) return;
      const nativeSet = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      nativeSet.call(el, String(next));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };

    const stepBtnCn = cn(
      "flex h-full w-8 items-center justify-center border",
      "bg-primary-100 dark:bg-primary-800",
      "text-primary-600 dark:text-primary-300",
      "hover:bg-primary-200 dark:hover:bg-primary-700",
      "transition-colors duration-150",
      "select-none",
      disabled && "opacity-60 cursor-not-allowed",
    );

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          data-testid="number-input"
          className={cn(
            "flex h-10 overflow-hidden rounded-lg border",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "border-error-500 ring-2 ring-error-500/30"
              : "border-primary-200 dark:border-primary-700 focus-within:border-primary-400 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/30",
          )}
        >
          <button type="button" tabIndex={-1} disabled={disabled} onClick={() => nudge(-1)} className={cn(stepBtnCn, "border-r border-l-0 border-t-0 border-b-0")} aria-label="Decrease">
            <span className="text-base font-medium">−</span>
          </button>
          <input
            ref={innerRef}
            id={id}
            type="number"
            disabled={disabled}
            step={step}
            min={min}
            max={max}
            value={value}
            onChange={onChange}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            className={cn(
              "w-full flex-1 border-none bg-primary-50 px-3 text-center text-sm dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100 outline-none",
              "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              disabled && "cursor-not-allowed",
              className,
            )}
            {...props}
          />
          <button type="button" tabIndex={-1} disabled={disabled} onClick={() => nudge(1)} className={cn(stepBtnCn, "border-l border-r-0 border-t-0 border-b-0")} aria-label="Increase">
            <span className="text-base font-medium">+</span>
          </button>
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

NumberInput.displayName = "NumberInput";

export default NumberInput;
export { type NumberInputProps };
