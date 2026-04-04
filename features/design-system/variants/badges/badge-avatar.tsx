import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeAvatarVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-full font-medium",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-200",
        secondary:
          "bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-200",
      },
      size: {
        sm: "text-[10px] pl-0.5 pr-2 py-0.5",
        md: "text-xs pl-0.5 pr-2.5 py-0.5",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

type BadgeAvatarProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeAvatarVariants> & {
    src?: string;
    name: string;
  };

function BadgeAvatar({
  className,
  color,
  size,
  src,
  name,
  ...props
}: BadgeAvatarProps) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const imgSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <span
      data-testid="badge"
      className={cn(badgeAvatarVariants({ color, size }), className)}
      {...props}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn(imgSize, "rounded-full object-cover shrink-0")}
        />
      ) : (
        <span
          className={cn(
            imgSize,
            "inline-flex items-center justify-center rounded-full shrink-0",
            "bg-primary-300 text-primary-800 text-[8px] font-bold",
            "dark:bg-primary-600 dark:text-primary-100"
          )}
          aria-hidden="true"
        >
          {initials}
        </span>
      )}
      {name}
    </span>
  );
}

export default BadgeAvatar;
