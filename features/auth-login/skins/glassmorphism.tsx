import type { ReactNode } from "react";

/**
 * Glassmorphism Skin
 *
 * Frosted glass card on a gradient mesh background.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * CSS classes used: glass, glass-strong, gradient-mesh
 * These are provided by the design-system feature's globals.css.
 */

interface LoginSkinProps {
  children: ReactNode;
}

export default function GlassmorphismSkin({ children }: LoginSkinProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface">
      {/* Gradient mesh background */}
      <div className="gradient-mesh absolute inset-0" />

      {/* Decorative blurred orbs */}
      <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary-500/20 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-secondary-500/20 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-accent-500/10 blur-3xl" />

      {/* Glass card */}
      <div className="glass-strong relative z-10 w-full max-w-md rounded-2xl border border-white/10 p-8 shadow-2xl">
        {children}
      </div>
    </div>
  );
}
