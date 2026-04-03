import type { ReactNode } from "react";

/**
 * Minimal Centered Skin
 *
 * Clean, distraction-free layout. Simple card centered on a neutral background.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 */

interface LoginSkinProps {
  children: ReactNode;
}

export default function MinimalCenteredSkin({ children }: LoginSkinProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 dark:bg-neutral-900 px-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-8 shadow-sm">
        {children}
      </div>
    </div>
  );
}
