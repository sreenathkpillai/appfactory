import type { ReactNode } from "react";

/**
 * Minimal Clean Dashboard Skin
 *
 * White/dark surface cards with no visual effects, clean borders, and generous spacing.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Relies on the surface and border tokens for light/dark mode support.
 */

interface DashboardSkinProps {
  children: ReactNode;
  appName?: string;
}

export default function MinimalCleanDashboardSkin({ children, appName }: DashboardSkinProps) {
  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {appName && (
          <div className="mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
              {appName}
            </span>
          </div>
        )}

        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
