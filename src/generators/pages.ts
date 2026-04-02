import type { GeneratedFile } from "./types.js";
import type { LoadedConfig } from "../config/loader.js";

export function generatePages(config: LoadedConfig): GeneratedFile[] {
  const { name: appName, description: appDesc } = config.app;

  return [
    // Root layout
    {
      path: "src/app/layout.tsx",
      content: `import type { Metadata } from "next";
import { ${config.fonts.body}, ${config.fonts.serif} } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const bodyFont = ${config.fonts.body}({
  variable: "${config.fonts.bodyVariable}",
  subsets: ["latin"],
  display: "swap",
});

const serifFont = ${config.fonts.serif}({
  variable: "${config.fonts.serifVariable}",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "${appName}",
  description: "${appDesc}",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={\`\${bodyFont.variable} \${serifFont.variable} antialiased\`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
`,
    },
    // Public layout
    {
      path: "src/app/(public)/layout.tsx",
      content: `export default function PublicLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <>
      <nav className="fixed top-0 w-full z-50 glass-strong">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-bold text-text-primary">${appName}</span>
          <a href="/login" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
            Sign In
          </a>
        </div>
      </nav>
      <main className="pt-16">{children}</main>
    </>
  );
}
`,
    },
    // Landing page
    {
      path: "src/app/(public)/page.tsx",
      content: `"use client";

import { motion } from "framer-motion";
import { fadeInUp, staggerContainer, staggerItem } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/animated-counter";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center gradient-mesh">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/80" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-3xl">
            <motion.h1 variants={staggerItem} className="heading-display text-text-primary">
              <span className="text-gradient">${appName}</span>
            </motion.h1>
            <motion.p variants={staggerItem} className="mt-6 text-xl text-text-secondary leading-relaxed max-w-2xl">
              ${appDesc || "A modern platform built with the latest web technologies."}
            </motion.p>
            <motion.div variants={staggerItem} className="mt-10 flex gap-4">
              <Link href="/login">
                <Button size="lg">Get Started</Button>
              </Link>
              <Button variant="glass" size="lg">Learn More</Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { label: "Users", target: 500, suffix: "+" },
              { label: "Projects", target: 100, suffix: "+" },
              { label: "Uptime", target: 99, suffix: "%" },
              { label: "Satisfaction", target: 95, suffix: "%" },
            ].map((stat) => (
              <motion.div key={stat.label} variants={staggerItem} className="text-center">
                <p className="text-4xl font-extrabold text-gradient">
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-sm font-medium text-text-secondary">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-extrabold text-text-primary">Built for modern teams</h2>
            <p className="mt-4 text-text-secondary max-w-xl mx-auto">
              Everything you need to manage your work, all in one place.
            </p>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid gap-6 md:grid-cols-3"
          >
            {[
              { title: "Fast & Secure", desc: "Built on Next.js with enterprise-grade security." },
              { title: "Dark Mode", desc: "Beautiful light and dark themes, system-aware." },
              { title: "Real-time", desc: "See changes instantly across your team." },
            ].map((feature) => (
              <motion.div key={feature.title} variants={staggerItem}>
                <Card>
                  <h3 className="text-lg font-bold text-text-primary">{feature.title}</h3>
                  <p className="mt-2 text-sm text-text-secondary">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
`,
    },
    // Login page
    {
      path: "src/app/(public)/login/page.tsx",
      content: `"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Lock, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center gradient-mesh px-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-accent-500/10 rounded-full blur-3xl" />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-sm relative z-10"
      >
        <motion.div
          variants={staggerItem}
          className="glass-strong rounded-2xl p-8 glow-primary"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 15 }}
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-500/30"
            >
              <Lock className="h-7 w-7" />
            </motion.div>
            <h1 className="text-2xl font-extrabold text-text-primary tracking-tight">
              ${config.login.heading}
            </h1>
            <p className="mt-2 text-sm text-text-secondary font-medium">
              ${config.login.subheading}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-400 font-medium"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </motion.div>
            )}

            <Button type="submit" className="w-full shadow-lg shadow-primary-500/20" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}
`,
    },
    // Portal layout
    {
      path: "src/app/(portal)/layout.tsx",
      content: `import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PortalSidebar } from "@/components/portal-sidebar";

export default async function PortalLayout({
  children,
}: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex h-screen overflow-hidden">
      <PortalSidebar
        user={{ name: session.user.name, email: session.user.email }}
        role={(session.user as unknown as Record<string, unknown>).role as string | undefined}
      />
      <main className="flex-1 overflow-y-auto bg-background relative">
        <div className="absolute inset-0 gradient-mesh opacity-30 pointer-events-none" />
        <div className="relative z-10 p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
`,
    },
    // Dashboard page
    {
      path: "src/app/(portal)/dashboard/page.tsx",
      content: `import { auth } from "@/lib/auth";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const session = await auth();
  const userName = session?.user?.name ?? "Member";

  return <DashboardClient userName={userName} />;
}
`,
    },
    {
      path: "src/app/(portal)/dashboard/dashboard-client.tsx",
      content: `"use client";

import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/animated-counter";

interface DashboardClientProps {
  userName: string;
}

export function DashboardClient({ userName }: DashboardClientProps) {
  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
      <motion.div variants={staggerItem}>
        <h1 className="text-2xl font-bold text-text-primary mb-2">
          Welcome back, {userName}
        </h1>
        <p className="text-text-secondary mb-8">
          Here&apos;s what&apos;s happening today.
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {[
          { label: "Total Items", value: 24, suffix: "" },
          { label: "Active", value: 18, suffix: "" },
          { label: "Completed", value: 6, suffix: "" },
          { label: "Growth", value: 12, suffix: "%" },
        ].map((stat) => (
          <motion.div key={stat.label} variants={staggerItem}>
            <Card>
              <p className="text-sm font-medium text-text-secondary">{stat.label}</p>
              <p className="text-3xl font-extrabold text-text-primary mt-2">
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
              </p>
            </Card>
          </motion.div>
        ))}
      </div>

      <motion.div variants={staggerItem}>
        <Card>
          <CardTitle>Quick Start</CardTitle>
          <CardDescription>
            Connect your database, seed it, and start building.
          </CardDescription>
        </Card>
      </motion.div>
    </motion.div>
  );
}
`,
    },
  ];
}
