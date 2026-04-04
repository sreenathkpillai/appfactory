import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeKeyboardVariants = cva(
  [
    "inline-flex items-center gap-0.5 font-mono font-medium",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      color: {
        default: "",
        secondary: "",
      },
      size: {
        sm: "text-[10px] gap-0.5",
        md: "text-xs gap-1",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

const keyStyles: Record<string, string> = {
  default: cn(
    "inline-flex items-center justify-center rounded-md px-1.5 py-0.5 min-w-[1.5rem]",
    "bg-primary-100 text-primary-600 border border-primary-200 border-b-2",
    "shadow-sm",
    "dark:bg-primary-800 dark:text-primary-300 dark:border-primary-700 dark:border-b-primary-600"
  ),
  secondary: cn(
    "inline-flex items-center justify-center rounded-md px-1.5 py-0.5 min-w-[1.5rem]",
    "bg-secondary-100 text-secondary-600 border border-secondary-200 border-b-2",
    "shadow-sm",
    "dark:bg-secondary-800 dark:text-secondary-300 dark:border-secondary-700 dark:border-b-secondary-600"
  ),
};

type BadgeKeyboardProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeKeyboardVariants> & {
    keys: string[];
  };

function BadgeKeyboard({
  className,
  color,
  size,
  keys,
  ...props
}: BadgeKeyboardProps) {
  const colorKey = color ?? "default";

  return (
    <span
      data-testid="badge"
      className={cn(badgeKeyboardVariants({ color, size }), className)}
      {...props}
    >
      {keys.map((k, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <span className="text-primary-400 dark:text-primary-500 select-none">+</span>
          )}
          <kbd className={keyStyles[colorKey]}>{k}</kbd>
        </React.Fragment>
      ))}
    </span>
  );
}

export default BadgeKeyboard;
