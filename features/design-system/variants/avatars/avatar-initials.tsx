import * as React from "react";
import { cn } from "@/lib/utils";

type AvatarSize = "sm" | "md" | "lg";

type AvatarInitialsProps = {
  name: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

const bgColors = [
  "bg-primary-500 dark:bg-primary-600",
  "bg-primary-600 dark:bg-primary-700",
  "bg-primary-700 dark:bg-primary-500",
  "bg-secondary-500 dark:bg-secondary-600",
  "bg-secondary-600 dark:bg-secondary-700",
  "bg-accent-500 dark:bg-accent-600",
  "bg-accent-600 dark:bg-accent-700",
  "bg-primary-400 dark:bg-primary-500",
];

function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? "?";
  return (
    (parts[0][0] ?? "") + (parts[parts.length - 1][0] ?? "")
  ).toUpperCase();
}

const AvatarInitials = React.forwardRef<HTMLDivElement, AvatarInitialsProps>(
  ({ name, size = "md", className }, ref) => {
    const initials = getInitials(name);
    const colorIndex = hashName(name) % bgColors.length;

    return (
      <div
        ref={ref}
        data-testid="avatar-initials"
        aria-label={name}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-medium text-white select-none",
          "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          "hover:scale-[1.05]",
          sizeClasses[size],
          bgColors[colorIndex],
          className,
        )}
      >
        {initials}
      </div>
    );
  },
);

AvatarInitials.displayName = "AvatarInitials";

export default AvatarInitials;
export { type AvatarInitialsProps, type AvatarSize, getInitials, hashName };
