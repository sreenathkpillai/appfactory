import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type RoleType = "admin" | "mod" | "member";

type AvatarRoleBadgeProps = {
  src?: string;
  name: string;
  role: RoleType;
  size?: AvatarSize;
  className?: string;
};

const roleStyles: Record<RoleType, string> = {
  admin: "bg-secondary-500 dark:bg-secondary-400 text-primary-50",
  mod: "bg-tertiary-500 dark:bg-tertiary-400 text-primary-50",
  member: "bg-primary-200 dark:bg-primary-700 text-primary-600 dark:text-primary-300",
};

const roleLabels: Record<RoleType, string> = {
  admin: "Admin",
  mod: "Mod",
  member: "Member",
};

const AvatarRoleBadge = React.forwardRef<HTMLDivElement, AvatarRoleBadgeProps>(
  ({ src, name, role, size = "md", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-role-badge"
        className={cn("inline-flex flex-col items-center gap-1", className)}
      >
        <AvatarImage src={src} alt={name} name={name} size={size} />
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
            "transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            roleStyles[role],
          )}
        >
          {roleLabels[role]}
        </span>
      </div>
    );
  },
);

AvatarRoleBadge.displayName = "AvatarRoleBadge";

export default AvatarRoleBadge;
export { type AvatarRoleBadgeProps, type RoleType };
