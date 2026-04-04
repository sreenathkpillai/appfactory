import type { ReactNode } from "react";

/**
 * Minimal Light Skin
 *
 * Clean white background with subtle shadows and no visual effects.
 * Relies on typography, spacing, and crisp borders for elegance.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 */

interface LandingSkinProps {
  children: ReactNode;
}

export default function MinimalLightSkin({ children }: LandingSkinProps) {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      {/* Clean, no-effects wrapper */}
      <div className="relative">
        {children}
      </div>

      {/* Override visual effects for minimal feel */}
      <style>{`
        .minimal-light-skin .gradient-mesh {
          display: none;
        }
        .minimal-light-skin .text-gradient {
          background: none;
          -webkit-text-fill-color: var(--color-primary-600, currentColor);
          color: var(--color-primary-600, currentColor);
        }
        .minimal-light-skin [class*="rounded-2xl"][class*="border"] {
          background: var(--color-surface);
          border-color: var(--color-border);
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        }
        .minimal-light-skin [class*="shadow-lg"] {
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
        }
      `}</style>
    </div>
  );
}
