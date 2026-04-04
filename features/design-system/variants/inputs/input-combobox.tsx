"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ComboboxOption = { value: string; label: string };

type ComboboxProps = {
  id: string;
  label: string;
  error?: string;
  options: ComboboxOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  ({ id, label, error, options, value, onChange, placeholder = "Search...", disabled }, ref) => {
    const errorId = `${id}-error`;
    const [query, setQuery] = React.useState("");
    const [open, setOpen] = React.useState(false);
    const wrapRef = React.useRef<HTMLDivElement>(null);
    const innerRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => innerRef.current!);

    React.useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, []);

    const filtered = options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
    const selectedLabel = options.find((o) => o.value === value)?.label ?? "";

    const select = (opt: ComboboxOption) => {
      onChange?.(opt.value);
      setQuery(opt.label);
      setOpen(false);
    };

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div ref={wrapRef} className="relative" data-testid="combobox-input">
          <input
            ref={innerRef}
            id={id}
            type="text"
            role="combobox"
            disabled={disabled}
            aria-expanded={open}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            aria-autocomplete="list"
            placeholder={placeholder}
            value={open ? query : selectedLabel || query}
            onFocus={() => { setOpen(true); setQuery(""); }}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
            className={cn(
              "w-full rounded-lg border px-3 py-2 text-sm",
              "bg-primary-50 dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100",
              "placeholder:text-primary-400 dark:placeholder:text-primary-500",
              "outline-none transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
              error
                ? "border-error-500 ring-2 ring-error-500/30"
                : "border-primary-200 dark:border-primary-700 focus:border-primary-400 dark:focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30",
              disabled && "opacity-60 cursor-not-allowed",
            )}
          />
          {open && filtered.length > 0 && (
            <ul role="listbox" className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-primary-200 bg-primary-50 py-1 shadow-lg dark:border-primary-700 dark:bg-primary-900">
              {filtered.map((opt) => (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={opt.value === value}
                  onClick={() => select(opt)}
                  className={cn(
                    "cursor-pointer px-3 py-1.5 text-sm",
                    "text-primary-900 dark:text-primary-100",
                    "hover:bg-primary-100 dark:hover:bg-primary-800",
                    opt.value === value && "bg-tertiary-50 dark:bg-tertiary-950 font-medium",
                  )}
                >
                  {opt.label}
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

Combobox.displayName = "Combobox";

export default Combobox;
export { type ComboboxProps, type ComboboxOption };
