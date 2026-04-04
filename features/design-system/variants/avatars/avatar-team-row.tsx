import * as React from "react";
import { cn } from "@/lib/utils";
import AvatarImage from "./avatar-image";
import type { AvatarSize } from "./avatar-initials";

type TeamMember = {
  name: string;
  src?: string;
};

type AvatarTeamRowProps = {
  members: TeamMember[];
  size?: AvatarSize;
  className?: string;
};

const AvatarTeamRow = React.forwardRef<HTMLDivElement, AvatarTeamRowProps>(
  ({ members, size = "sm", className }, ref) => {
    return (
      <div
        ref={ref}
        data-testid="avatar-team-row"
        className={cn("flex items-start gap-4", className)}
      >
        {members.map((member, i) => (
          <div
            key={`${member.name}-${i}`}
            className="flex flex-col items-center gap-1.5"
          >
            <div
              className={cn(
                "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                "hover:scale-110",
              )}
            >
              <AvatarImage
                src={member.src}
                alt={member.name}
                name={member.name}
                size={size}
              />
            </div>
            <span className="text-xs font-medium text-primary-600 dark:text-primary-400 text-center max-w-[4rem] truncate">
              {member.name.split(" ")[0]}
            </span>
          </div>
        ))}
      </div>
    );
  },
);

AvatarTeamRow.displayName = "AvatarTeamRow";

export default AvatarTeamRow;
export { type AvatarTeamRowProps, type TeamMember };
