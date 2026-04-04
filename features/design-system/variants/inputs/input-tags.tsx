"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type TagsInputProps = {
  id: string;
  label: string;
  error?: string;
  value?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
};

const TagsInput = React.forwardRef<HTMLInputElement, TagsInputProps>(
  ({ id, label, error, value = [], onChange, placeholder = "Type and press Enter", disabled }, ref) => {
    const errorId = `${id}-error`;
    const [tags, setTags] = React.useState<string[]>(value);
    const [input, setInput] = React.useState("");
    const innerRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => innerRef.current!);

    React.useEffect(() => { setTags(value); }, [value]);

    const addTag = (raw: string) => {
      const tag = raw.trim();
      if (!tag || tags.includes(tag)) return;
      const next = [...tags, tag];
      setTags(next);
      onChange?.(next);
      setInput("");
    };

    const removeTag = (i: number) => {
      const next = tags.filter((_, idx) => idx !== i);
      setTags(next);
      onChange?.(next);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter") { e.preventDefault(); addTag(input); }
      if (e.key === "Backspace" && !input && tags.length) removeTag(tags.length - 1);
    };

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          data-testid="tags-input"
          onClick={() => innerRef.current?.focus()}
          className={cn(
            "flex min-h-[40px] flex-wrap items-center gap-1.5 rounded-lg border px-2 py-1.5",
            "bg-primary-50 dark:bg-primary-900",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            error
              ? "border-error-500 ring-2 ring-error-500/30"
              : "border-primary-200 dark:border-primary-700 focus-within:border-primary-400 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/30",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        >
          {tags.map((tag, i) => (
            <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-tertiary-100 px-2.5 py-0.5 text-xs font-medium text-tertiary-700 dark:bg-tertiary-900 dark:text-tertiary-300">
              {tag}
              {!disabled && (
                <button type="button" onClick={() => removeTag(i)} aria-label={`Remove ${tag}`} className="ml-0.5 hover:text-tertiary-900 dark:hover:text-tertiary-100 transition-colors duration-150">
                  &times;
                </button>
              )}
            </span>
          ))}
          <input
            ref={innerRef}
            id={id}
            value={input}
            disabled={disabled}
            placeholder={tags.length === 0 ? placeholder : ""}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            className="min-w-[80px] flex-1 border-none bg-transparent py-0.5 text-sm text-primary-900 outline-none placeholder:text-primary-400 dark:text-primary-100 dark:placeholder:text-primary-500"
          />
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

TagsInput.displayName = "TagsInput";

export default TagsInput;
export { type TagsInputProps };
