import type { ReactNode } from "react";

/**
 * Gradient Accent Dashboard Skin
 *
 * Gradient header bar with colored accent cards and a bold visual identity.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Features a primary-to-secondary gradient banner at the top that
 * anchors the dashboard with strong brand presence.
 */

interface DashboardSkinProps {
  children: ReactNode;
  appName?: string;
}

export default function GradientAccentDashboardSkin({ children, appName }: DashboardSkinProps) {
  return (
    <div className="min-h-screen bg-surface">
      {/* Gradient header bar */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-500 to-secondary-500">
        {/* Decorative pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 1200 120">
            <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" className="fill-white" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {appName && (
            <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-white/70">
              {appName}
            </span>
          )}
          <div className="h-8" />
        </div>
      </div>

      {/* Content area — overlaps header */}
      <div className="relative z-10 mx-auto -mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-surface p-6 shadow-lg sm:p-8">
          {children}
        </div>
        <div className="h-8" />
      </div>
    </div>
  );
}
