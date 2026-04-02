import type { GeneratedFile } from "./types.js";
import type { LoadedConfig, DerivedModel } from "../config/loader.js";

function buildNavGroups(models: DerivedModel[]): string {
  // Group models by navGroup
  const groups = new Map<string, DerivedModel[]>();
  for (const model of models) {
    const existing = groups.get(model.navGroup) ?? [];
    existing.push(model);
    groups.set(model.navGroup, existing);
  }

  const groupEntries: string[] = [];

  // Main group (always first)
  groupEntries.push(`    {
      label: null,
      items: [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      ],
    }`);

  // Model groups
  for (const [label, models] of groups) {
    const items = models
      .map(
        (m) =>
          `        { href: "/${m.slug}", label: "${m.pascalPlural}", icon: ${m.navIcon} },`
      )
      .join("\n");

    groupEntries.push(`    {
      label: "${label}",
      items: [
${items}
      ],
    }`);
  }

  // System group
  groupEntries.push(`    {
      label: "System",
      items: [
        { href: "/settings", label: "Settings", icon: Settings },
      ],
    }`);

  return groupEntries.join(",\n");
}

function collectNavIcons(models: DerivedModel[]): string[] {
  const icons = new Set<string>(["LayoutDashboard", "Settings", "Menu", "X", "LogOut", "ChevronLeft", "ChevronRight"]);
  for (const model of models) {
    icons.add(model.navIcon);
  }
  return Array.from(icons);
}

export function generateComponents(config: LoadedConfig): GeneratedFile[] {
  const navIcons = collectNavIcons(config.derivedModels);

  return [
    {
      path: "src/components/ui/button.tsx",
      content: `"use client";

import { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.97] relative overflow-hidden",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-b from-primary-400 to-primary-600 text-white shadow-md shadow-primary-500/25 hover:from-primary-300 hover:to-primary-500",
        secondary:
          "bg-surface text-text-primary border border-border-strong hover:bg-neutral-100 dark:hover:bg-neutral-200 shadow-sm hover:shadow-md",
        ghost:
          "text-text-secondary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-200",
        danger:
          "bg-gradient-to-b from-red-400 to-red-600 text-white shadow-md shadow-red-500/25",
        glass:
          "glass text-text-primary hover:bg-white/90 dark:hover:bg-white/12 hover:shadow-lg border-white/20",
      },
      size: {
        sm: "h-8 px-3.5 text-xs rounded-lg",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
`,
    },
    {
      path: "src/components/ui/card.tsx",
      content: `import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export function Card({ className, glass = true, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl p-6 transition-all duration-300",
        glass ? "glass hover-glow" : "bg-surface border border-border hover:shadow-md",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-4", className)} {...props}>{children}</div>;
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-lg font-bold text-text-primary tracking-tight", className)} {...props}>{children}</h3>;
}

export function CardDescription({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-text-secondary mt-1.5 leading-relaxed", className)} {...props}>{children}</p>;
}

export function CardContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("", className)} {...props}>{children}</div>;
}

export function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-4 flex items-center gap-2 pt-4 border-t border-border/50", className)} {...props}>{children}</div>;
}
`,
    },
    {
      path: "src/components/ui/input.tsx",
      content: `import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\\s+/g, "-");
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-text-primary">
            {label}
          </label>
        )}
        <input
          id={inputId}
          className={cn(
            "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary",
            "placeholder:text-text-tertiary",
            "focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "transition-colors duration-200",
            error && "border-error focus:ring-error",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <p className="text-xs text-error" role="alert">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
`,
    },
    {
      path: "src/components/ui/badge.tsx",
      content: `import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full font-semibold transition-all duration-150 cursor-default",
  {
    variants: {
      variant: {
        solid: "",
        subtle: "",
        outline: "bg-transparent ring-1",
      },
      color: {
        primary: "",
        secondary: "",
        accent: "",
        success: "",
        warning: "",
        danger: "",
        neutral: "",
      },
      size: {
        sm: "px-2 py-px text-[10px]",
        md: "px-2.5 py-0.5 text-xs",
        lg: "px-3 py-1 text-sm",
      },
    },
    compoundVariants: [
      { variant: "solid", color: "primary",   className: "bg-primary-500 text-white" },
      { variant: "solid", color: "success",   className: "bg-emerald-500 text-white" },
      { variant: "solid", color: "warning",   className: "bg-amber-500 text-white" },
      { variant: "solid", color: "danger",    className: "bg-red-500 text-white" },
      { variant: "solid", color: "neutral",   className: "bg-neutral-500 text-white" },
      { variant: "subtle", color: "primary",  className: "bg-primary-100 text-primary-700 dark:bg-primary-500/15 dark:text-primary-700" },
      { variant: "subtle", color: "success",  className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400" },
      { variant: "subtle", color: "warning",  className: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" },
      { variant: "subtle", color: "danger",   className: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" },
      { variant: "subtle", color: "neutral",  className: "bg-neutral-100 text-neutral-600 dark:bg-white/6 dark:text-white/50" },
      { variant: "outline", color: "primary", className: "ring-primary-300 text-primary-600 dark:ring-primary-500/30 dark:text-primary-700" },
      { variant: "outline", color: "success", className: "ring-emerald-300 text-emerald-600 dark:ring-emerald-500/30 dark:text-emerald-400" },
      { variant: "outline", color: "danger",  className: "ring-red-300 text-red-600 dark:ring-red-500/30 dark:text-red-400" },
      { variant: "outline", color: "neutral", className: "ring-border text-text-secondary dark:ring-white/10 dark:text-white/40" },
    ],
    defaultVariants: {
      variant: "subtle",
      color: "primary",
      size: "md",
    },
  }
);

export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color">,
  VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, color, size, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, color, size }), className)} {...props} />
  );
}
`,
    },
    {
      path: "src/components/theme-toggle.tsx",
      content: `"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        className={cn(
          "h-8 w-16 rounded-full bg-neutral-200 dark:bg-neutral-700",
          className
        )}
        aria-label="Toggle theme"
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      role="switch"
      aria-checked={isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative h-8 w-16 rounded-full cursor-pointer overflow-hidden",
        "transition-all duration-500 focus-ring",
        className
      )}
      aria-label={\`Switch to \${isDark ? "light" : "dark"} mode\`}
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{
          background: isDark
            ? "linear-gradient(135deg, #011540 0%, #020c22 100%)"
            : "linear-gradient(135deg, #fef9e7 0%, #fbe388 100%)",
        }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        className="absolute top-0.5 h-7 w-7 rounded-full"
        animate={{ x: isDark ? 33 : 3 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
      >
        <motion.div
          className="h-full w-full rounded-full flex items-center justify-center"
          animate={{
            backgroundColor: isDark ? "#021c54" : "#fffdf5",
            boxShadow: isDark
              ? "0 2px 8px rgba(0,0,0,0.4)"
              : "0 2px 8px rgba(0,0,0,0.08)",
          }}
        >
          <motion.svg
            width="16" height="16" viewBox="0 0 16 16" fill="none"
            animate={{ rotate: isDark ? 0 : 360 }}
            transition={{ duration: isDark ? 0.5 : 20, repeat: isDark ? 0 : Infinity, ease: isDark ? "easeOut" : "linear" }}
          >
            <defs>
              <mask id="moon-mask">
                <rect width="16" height="16" fill="white" />
                <motion.circle
                  r="3.5" fill="black"
                  animate={{ cx: isDark ? 10.5 : 16, cy: isDark ? 5.5 : 3 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </mask>
            </defs>
            <motion.circle
              cx="8" cy="8" mask="url(#moon-mask)"
              animate={{ fill: isDark ? "#9bbdd3" : "#F2BB13", r: isDark ? 4.5 : 4 }}
              transition={{ duration: 0.4 }}
            />
          </motion.svg>
        </motion.div>
      </motion.div>
    </button>
  );
}
`,
    },
    {
      path: "src/components/animated-counter.tsx",
      content: `"use client";

import { useState, useRef, useEffect } from "react";
import { useInView } from "framer-motion";

export function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    const duration = 2000;
    const start = Date.now();
    const step = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    step();
  }, [isInView, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}
`,
    },
    {
      path: "src/components/portal-sidebar.tsx",
      content: `"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { slideInFromLeft } from "@/lib/motion";
import {
  ${navIcons.join(",\n  ")},
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string | null;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
${buildNavGroups(config.derivedModels)}
  ];

interface PortalSidebarProps {
  user: { name?: string | null; email?: string | null };
  role?: string;
}

export function PortalSidebar({ user, role }: PortalSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const allGroups = role === "ADMIN"
    ? [
        ...navGroups,
        {
          label: "Admin",
          items: [{ href: "/admin", label: "Admin Panel", icon: Settings }],
        },
      ]
    : navGroups;

  const sidebarContent = (
    <div className={cn(
      "flex flex-col h-full sidebar-gradient text-[var(--sidebar-text)]",
      collapsed ? "w-16" : "w-64",
      "transition-all duration-300"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        {!collapsed && (
          <span className="text-sm font-bold tracking-tight truncate">
            ${config.app.name}
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-[var(--sidebar-hover)] transition-colors hidden md:block"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
        {allGroups.map((group, gi) => (
          <div key={gi}>
            {group.label && !collapsed && (
              <p className="px-3 mb-2 text-[10px] uppercase tracking-widest font-semibold text-white/40">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all relative",
                      isActive
                        ? "bg-[var(--sidebar-active)] text-white"
                        : "text-white/60 hover:text-white hover:bg-[var(--sidebar-hover)]"
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="absolute inset-0 rounded-lg bg-[var(--sidebar-active)]"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    <item.icon className={cn("h-4 w-4 shrink-0 relative z-10", collapsed && "mx-auto")} />
                    {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-4 space-y-3">
        <ThemeToggle />
        {!collapsed && (
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{user.name ?? "User"}</p>
              <p className="text-[10px] text-white/40 truncate">{user.email}</p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="p-1.5 rounded-lg hover:bg-[var(--sidebar-hover)] transition-colors shrink-0"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay + drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              variants={slideInFromLeft}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed left-0 top-0 bottom-0 z-50 md:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/10 z-10"
              >
                <X className="h-4 w-4 text-white" />
              </button>
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden md:block shrink-0">
        {sidebarContent}
      </div>
    </>
  );
}
`,
    },
  ];
}
