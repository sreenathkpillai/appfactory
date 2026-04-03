import type { ReactNode } from "react";

/**
 * Split Screen Skin
 *
 * Two-column layout: left panel with branding/gradient, right panel with login form.
 * Collapses to single column on mobile.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 */

interface LoginSkinProps {
  children: ReactNode;
  appName?: string;
  tagline?: string;
}

export default function SplitScreenSkin({
  children,
  appName = "App",
  tagline = "Welcome back. Sign in to continue.",
}: LoginSkinProps) {
  return (
    <div className="flex min-h-screen">
      {/* Branding panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-primary-600 to-primary-500 p-12 text-white">
        <div>
          <h1 className="text-3xl font-bold">{appName}</h1>
        </div>

        <div className="space-y-4">
          <p className="text-xl font-medium leading-relaxed opacity-90">
            {tagline}
          </p>
          <div className="flex gap-2">
            <div className="h-1 w-12 rounded-full bg-white/40" />
            <div className="h-1 w-8 rounded-full bg-white/20" />
            <div className="h-1 w-4 rounded-full bg-white/10" />
          </div>
        </div>

        <p className="text-sm opacity-50">
          &copy; {new Date().getFullYear()} {appName}. All rights reserved.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex w-full lg:w-1/2 items-center justify-center bg-surface px-6 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
