import type { ReactNode } from "react";

/**
 * Bold Gradient Skin
 *
 * Vibrant gradient backgrounds, bold color blocks, and oversized visual impact.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * CSS classes used: text-gradient
 * These are provided by the design-system feature's globals.css.
 */

interface LandingSkinProps {
  children: ReactNode;
}

export default function BoldGradientSkin({ children }: LandingSkinProps) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Full-bleed gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600" />

      {/* Diagonal accent stripe */}
      <div className="absolute inset-0 bg-gradient-to-tr from-accent-500/20 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Override tokens for bold treatment */}
      <style>{`
        .bold-gradient-skin h1,
        .bold-gradient-skin h2 {
          color: white;
        }
        .bold-gradient-skin .text-gradient {
          background: linear-gradient(135deg, white, var(--color-accent-300, #fbbf24));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .bold-gradient-skin .text-text-secondary,
        .bold-gradient-skin .text-text-muted {
          color: rgba(255, 255, 255, 0.75);
        }
        .bold-gradient-skin .text-text-tertiary {
          color: rgba(255, 255, 255, 0.5);
        }
        .bold-gradient-skin [class*="rounded-2xl"][class*="border"] {
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(12px);
          border-color: rgba(255, 255, 255, 0.12);
        }
        .bold-gradient-skin .bg-surface {
          background: rgba(0, 0, 0, 0.15);
        }
        .bold-gradient-skin [class*="border-border"] {
          border-color: rgba(255, 255, 255, 0.12);
        }
        .bold-gradient-skin .text-text-primary {
          color: white;
        }
      `}</style>
    </div>
  );
}
