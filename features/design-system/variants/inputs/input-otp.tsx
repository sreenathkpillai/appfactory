"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type OtpInputProps = {
  id: string;
  label: string;
  length?: number;
  error?: string;
  disabled?: boolean;
  onComplete?: (code: string) => void;
};

const OtpInput = React.forwardRef<HTMLDivElement, OtpInputProps>(
  ({ id, label, length = 6, error, disabled, onComplete }, ref) => {
    const errorId = `${id}-error`;
    const [values, setValues] = React.useState<string[]>(Array(length).fill(""));
    const inputs = React.useRef<(HTMLInputElement | null)[]>([]);

    const focusAt = (i: number) => inputs.current[i]?.focus();

    const handleChange = (i: number, val: string) => {
      if (!/^\d*$/.test(val)) return;
      const next = [...values];
      next[i] = val.slice(-1);
      setValues(next);
      if (val && i < length - 1) focusAt(i + 1);
      const code = next.join("");
      if (code.length === length && next.every(Boolean)) onComplete?.(code);
    };

    const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
      if (e.key === "Backspace" && !values[i] && i > 0) focusAt(i - 1);
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const data = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
      if (!data) return;
      const next = [...values];
      data.split("").forEach((ch, i) => { next[i] = ch; });
      setValues(next);
      focusAt(Math.min(data.length, length - 1));
      if (data.length === length) onComplete?.(data);
    };

    return (
      <div ref={ref} className="flex flex-col gap-1.5">
        <label className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div className="flex gap-2" data-testid="otp-input">
          {values.map((v, i) => (
            <input
              key={i}
              ref={(el) => { inputs.current[i] = el; }}
              id={i === 0 ? id : undefined}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={v}
              disabled={disabled}
              aria-describedby={error ? errorId : undefined}
              aria-invalid={error ? true : undefined}
              onPaste={i === 0 ? handlePaste : undefined}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className={cn(
                "h-12 w-10 rounded-lg border text-center text-lg font-semibold",
                "bg-primary-50 dark:bg-primary-900",
                "text-primary-900 dark:text-primary-100",
                "outline-none transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                error
                  ? "border-error-500 ring-2 ring-error-500/30"
                  : "border-primary-200 dark:border-primary-700 focus:border-tertiary-500 focus:ring-2 focus:ring-tertiary-500/30",
                disabled && "opacity-60 cursor-not-allowed",
              )}
            />
          ))}
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

OtpInput.displayName = "OtpInput";

export default OtpInput;
export { type OtpInputProps };
