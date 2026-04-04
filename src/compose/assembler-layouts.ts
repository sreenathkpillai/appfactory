import { join } from "node:path";
import { writeFileSafe } from "./assembler-helpers.js";

// ---------------------------------------------------------------------------
// Step 7: Generate layouts (root, public, portal)
// ---------------------------------------------------------------------------

export function generateLayouts(
  projectDir: string,
  appName: string,
  _appSlug: string,
  appDescription?: string,
): number {
  let count = 0;
  const desc = appDescription ?? `${appName} — powered by App Factory`;

  // Root layout
  const rootLayout = `import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "${appName}",
  description: "${desc}",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={\`\${fontSans.variable} font-sans antialiased\`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
`;
  writeFileSafe(join(projectDir, "src/app/layout.tsx"), rootLayout);
  count++;

  // Public layout
  const publicLayout = `export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}
`;
  writeFileSafe(join(projectDir, "src/app/(public)/layout.tsx"), publicLayout);
  count++;

  // Portal layout
  const portalLayout = `import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar is rendered by the sidebar-nav feature */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
`;
  writeFileSafe(join(projectDir, "src/app/(portal)/layout.tsx"), portalLayout);
  count++;

  return count;
}
