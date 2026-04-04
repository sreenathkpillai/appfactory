import type { ReactNode } from "react";

/**
 * Glassmorphism Skin
 *
 * Glass cards, gradient mesh background, and frosted blur effects.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * CSS classes used: glass, glass-strong, glass-subtle, gradient-mesh
 * These are provided by the design-system feature's globals.css.
 */

interface LandingSkinProps {
  children: ReactNode;
}

export default function GlassmorphismSkin({ children }: LandingSkinProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-surface">
      {/* Gradient mesh background */}
      <div className="gradient-mesh absolute inset-0" />

      {/* Decorative blurred orbs */}
      <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-primary-500/20 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-secondary-500/20 blur-3xl" />
      <div className="absolute top-1/3 right-1/4 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" />

      {/* Glass overlay on sections */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Add glass treatment to cards via CSS cascade */}
      <style>{`
        .glassmorphism-skin [class*="rounded-2xl"][class*="border"] {
          backdrop-filter: blur(12px);
          background: color-mix(in srgb, var(--color-surface) 70%, transparent);
          border-color: color-mix(in srgb, white 10%, transparent);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
        }
      `}</style>
    </div>
  );
}
