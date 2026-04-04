import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type AvatarGridProps = {
  avatars: { name: string; src?: string }[];
  columns?: 3 | 4;
  size?: AvatarSize;
  className?: string;
};

const gridCols = {
  3: "grid-cols-3",
  4: "grid-cols-4",
};

const AvatarGrid = React.forwardRef<HTMLDivElement, AvatarGridProps>(
  ({ avatars, columns = 3, size = "sm", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-grid"
        className={cn(
          "inline-grid gap-2",
          gridCols[columns],
          className,
        )}
      >
        {avatars.map((avatar, i) => (
          <div
            key={`${avatar.name}-${i}`}
            className={cn(
              "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "hover:scale-110 hover:z-10",
            )}
          >
            <AvatarImage
              src={avatar.src}
              alt={avatar.name}
              name={avatar.name}
              size={size}
            />
          </div>
        ))}
      </div>
    );
  },
);

AvatarGrid.displayName = "AvatarGrid";

export default AvatarGrid;
export { type AvatarGridProps };
