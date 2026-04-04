import * as React from "react";
import { cn } from "@/lib/utils";
import type { AvatarSize } from "./avatar-initials";

type AvatarEmojiProps = {
  emoji: string;
  label?: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, { container: string; emoji: string }> = {
  sm: { container: "h-8 w-8", emoji: "text-lg" },
  md: { container: "h-10 w-10", emoji: "text-xl" },
  lg: { container: "h-12 w-12", emoji: "text-2xl" },
};

const AvatarEmoji = React.forwardRef<HTMLDivElement, AvatarEmojiProps>(
  ({ emoji, label, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-emoji"
        aria-label={label ?? emoji}
        role="img"
        className={cn(
          "inline-flex items-center justify-center rounded-full select-none",
          "bg-primary-100 dark:bg-primary-800",
          "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:scale-[1.1]",
          sizeClasses[size].container,
          className,
        )}
      >
        <span className={sizeClasses[size].emoji}>{emoji}</span>
      </div>
    );
  },
);

AvatarEmoji.displayName = "AvatarEmoji";

export default AvatarEmoji;
export { type AvatarEmojiProps };
