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

  // Public layout — includes a top nav with app name and sign-in link
  const publicLayout = `import Link from "next/link";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-text-primary tracking-tight">
            ${appName}
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </nav>
      <main className="pt-16">{children}</main>
    </div>
  );
}
`;
  writeFileSafe(join(projectDir, "src/app/(public)/layout.tsx"), publicLayout);
  count++;

  // Portal layout — includes sidebar when the component exists
  const portalLayout = `import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PortalSidebarWrapper } from "@/components/portal-sidebar-wrapper";

export default async function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = {
    name: session.user.name,
    email: session.user.email,
  };
  const role = (session.user as unknown as { role?: string }).role;

  return (
    <div className="flex min-h-screen bg-background">
      <PortalSidebarWrapper user={user} role={role} />
      <main className="flex-1 overflow-y-auto p-6">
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
