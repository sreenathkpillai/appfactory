import * as React from "react";
import { cn } from "@/lib/utils";

type CountryCode = { code: string; dial: string; flag: string };

const COUNTRIES: CountryCode[] = [
  { code: "US", dial: "+1", flag: "🇺🇸" },
  { code: "GB", dial: "+44", flag: "🇬🇧" },
  { code: "CA", dial: "+1", flag: "🇨🇦" },
  { code: "AU", dial: "+61", flag: "🇦🇺" },
  { code: "DE", dial: "+49", flag: "🇩🇪" },
  { code: "FR", dial: "+33", flag: "🇫🇷" },
  { code: "JP", dial: "+81", flag: "🇯🇵" },
  { code: "IN", dial: "+91", flag: "🇮🇳" },
  { code: "BR", dial: "+55", flag: "🇧🇷" },
  { code: "MX", dial: "+52", flag: "🇲🇽" },
];

type PhoneInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  error?: string;
  countries?: CountryCode[];
  defaultCountry?: string;
};

const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, id, label, error, disabled, countries = COUNTRIES, defaultCountry = "US", ...props }, ref) => {
    const errorId = `${id}-error`;
    const [country, setCountry] = React.useState(defaultCountry);
    const selected = countries.find((c) => c.code === country) ?? countries[0];

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          data-testid="phone-input"
          className={cn(
            "flex h-10 overflow-hidden rounded-lg border",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "border-error-500 ring-2 ring-error-500/30"
              : "border-primary-200 dark:border-primary-700 focus-within:border-primary-400 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/30",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        >
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            disabled={disabled}
            aria-label="Country code"
            className={cn(
              "h-full border-r border-primary-200 bg-primary-100 px-2 text-sm dark:border-primary-700 dark:bg-primary-800",
              "text-primary-900 dark:text-primary-100 outline-none",
              disabled && "cursor-not-allowed",
            )}
          >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.dial}
              </option>
            ))}
          </select>
          <input
            ref={ref}
            id={id}
            type="tel"
            disabled={disabled}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            placeholder={`${selected.dial} (555) 123-4567`}
            className={cn(
              "w-full flex-1 border-none bg-primary-50 px-3 text-sm dark:bg-primary-900",
              "text-primary-900 dark:text-primary-100 outline-none",
              "placeholder:text-primary-400 dark:placeholder:text-primary-500",
              disabled && "cursor-not-allowed",
              className,
            )}
            {...props}
          />
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

PhoneInput.displayName = "PhoneInput";

export default PhoneInput;
export { type PhoneInputProps, type CountryCode };
