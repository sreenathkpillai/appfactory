import type { ReactNode } from "react";

/**
 * Glassmorphism Dashboard Skin
 *
 * Glass cards on a gradient mesh background with frosted blur effects.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * CSS classes used: glass, glass-strong, gradient-mesh
 * These are provided by the design-system feature's globals.css.
 */

interface DashboardSkinProps {
  children: ReactNode;
  appName?: string;
}

export default function GlassmorphismDashboardSkin({ children, appName }: DashboardSkinProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-surface">
      {/* Gradient mesh background */}
      <div className="gradient-mesh fixed inset-0" />

      {/* Decorative blurred orbs */}
      <div className="fixed -top-32 -left-32 h-96 w-96 rounded-full bg-primary-500/15 blur-3xl" />
      <div className="fixed -bottom-32 -right-32 h-96 w-96 rounded-full bg-secondary-500/15 blur-3xl" />
      <div className="fixed top-1/3 right-1/4 h-64 w-64 rounded-full bg-accent-500/10 blur-3xl" />

      {/* Content wrapper */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {appName && (
          <div className="mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
              {appName}
            </span>
          </div>
        )}

        <div className="glass-strong rounded-2xl border border-white/10 p-6 shadow-2xl sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
