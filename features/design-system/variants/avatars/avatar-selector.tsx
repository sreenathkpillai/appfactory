"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check } from "@phosphor-icons/react";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type SelectableAvatar = {
  id: string;
  name: string;
  src?: string;
};

type AvatarSelectorProps = {
  avatars: SelectableAvatar[];
  value: string;
  onChange: (id: string) => void;
  size?: AvatarSize;
  className?: string;
};

const AvatarSelector = React.forwardRef<HTMLDivElement, AvatarSelectorProps>(
  ({ avatars, value, onChange, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        role="radiogroup"
        data-testid="avatar-selector"
        className={cn("flex flex-wrap gap-3", className)}
      >
        {avatars.map((avatar) => {
          const selected = avatar.id === value;
          return (
            <button
              key={avatar.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={avatar.name}
              onClick={() => onChange(avatar.id)}
              className={cn(
                "relative rounded-full outline-none",
                "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                "focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:ring-offset-2",
                "focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
                selected
                  ? "ring-2 ring-primary-500 dark:ring-primary-400 scale-110"
                  : "hover:scale-105 opacity-70 hover:opacity-100",
              )}
            >
              <AvatarImage src={avatar.src} alt={avatar.name} name={avatar.name} size={size} />
              {selected && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 dark:bg-primary-400 text-primary-50"
                >
                  <Check weight="bold" className="h-3 w-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  },
);

AvatarSelector.displayName = "AvatarSelector";

export default AvatarSelector;
export { type AvatarSelectorProps, type SelectableAvatar };
