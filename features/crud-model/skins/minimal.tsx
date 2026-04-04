import type { ReactNode } from "react";

/**
 * Minimal CRUD Skin
 *
 * Clean, solid-bordered surfaces with no visual effects.
 * Generous spacing and typography-driven hierarchy on a flat background.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Prioritizes readability and accessibility.
 */

interface CrudSkinProps {
  children: ReactNode;
  appName?: string;
}

export default function MinimalCrudSkin({ children, appName }: CrudSkinProps) {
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
