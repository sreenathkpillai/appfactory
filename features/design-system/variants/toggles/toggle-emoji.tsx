"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type EmojiOption = {
  emoji: string;
  label: string;
};

type ToggleEmojiProps = {
  options?: EmojiOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
  className?: string;
};

const defaultEmojis: EmojiOption[] = [
  { emoji: "\u{1F44D}", label: "Like" },
  { emoji: "\u{2764}\u{FE0F}", label: "Love" },
  { emoji: "\u{1F602}", label: "Laugh" },
  { emoji: "\u{1F632}", label: "Wow" },
  { emoji: "\u{1F622}", label: "Sad" },
];

const ToggleEmoji = React.forwardRef<HTMLDivElement, ToggleEmojiProps>(
  ({ options = defaultEmojis, selected, onChange, disabled, className }, ref) => {
    const toggle = (emoji: string) => {
      if (disabled) return;
      const next = selected.includes(emoji)
        ? selected.filter((e) => e !== emoji)
        : [...selected, emoji];
      onChange(next);
    };

    return (
      <div
        ref={ref}
        data-testid="toggle-emoji"
        className={cn("inline-flex items-center gap-1", className)}
      >
        {options.map((opt) => {
          const active = selected.includes(opt.emoji);
          return (
            <button
              key={opt.emoji}
              type="button"
              aria-pressed={active}
              aria-label={opt.label}
              disabled={disabled}
              onClick={() => toggle(opt.emoji)}
              className={cn(
                "rounded-full p-2 text-lg select-none",
                "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
                disabled && "opacity-60 cursor-not-allowed",
                active
                  ? "bg-primary-100 dark:bg-primary-800 scale-115"
                  : "hover:bg-primary-50 dark:hover:bg-primary-900 hover:scale-110",
              )}
            >
              {opt.emoji}
            </button>
          );
        })}
      </div>
    );
  },
);

ToggleEmoji.displayName = "ToggleEmoji";

export default ToggleEmoji;
export { type ToggleEmojiProps, type EmojiOption };
