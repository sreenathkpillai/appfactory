import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeRoleVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-widest",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
    "hover:scale-105",
  ],
  {
    variants: {
      role: {
        admin:
          "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300",
        member:
          "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
        viewer:
          "bg-primary-100 text-primary-500 dark:bg-primary-800 dark:text-primary-400",
      },
      size: {
        sm: "text-[10px] px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      role: "member",
      size: "md",
    },
  }
);

const icons: Record<string, React.ReactNode> = {
  admin: (
    <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
    </svg>
  ),
  member: (
    <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" />
    </svg>
  ),
  viewer: (
    <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
};

type BadgeRoleProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeRoleVariants>;

function BadgeRole({ className, role, size, children, ...props }: BadgeRoleProps) {
  const key = role ?? "member";
  return (
    <span
      data-testid="badge"
      className={cn(badgeRoleVariants({ role, size }), className)}
      {...props}
    >
      {icons[key]}
      {children ?? key.charAt(0).toUpperCase() + key.slice(1)}
    </span>
  );
}

export default BadgeRole;
