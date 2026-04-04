"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  LayoutDashboard,
  Settings,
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

interface SidebarProps {
  user: { name?: string | null; email?: string | null };
  role?: string;
  navGroups: NavGroup[];
}

/**
 * Sidebar Collapsible
 *
 * Full sidebar with collapse toggle, nav groups, active state animation,
 * user footer with sign out, and mobile drawer overlay.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - NextAuth session for user prop and signOut
 * - navGroups built from composed features
 * - ThemeToggle component from design-system
 */
export default function SidebarCollapsible({ user, role, navGroups }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = useCallback(() => {
    signOut({ callbackUrl: "/login" });
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const allGroups =
    role === "ADMIN"
      ? [
          ...navGroups,
          {
            label: "Admin",
            items: [{ href: "/admin", label: "Admin Panel", icon: Settings }],
          },
        ]
      : navGroups;

  const sidebarContent = (
    <div
      data-testid="sidebar-container"
      className={cn(
        "flex flex-col h-full sidebar-gradient text-[var(--sidebar-text)]",
        collapsed ? "w-16" : "w-64",
        "transition-all duration-300"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        {!collapsed && (
          <span className="text-sm font-bold tracking-tight truncate">
            {{appName}}
          </span>
        )}
        <button
          data-testid="sidebar-collapse-toggle"
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-[var(--sidebar-hover)] transition-colors hidden md:block"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav data-testid="sidebar-nav" className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
        {allGroups.map((group, gi) => (
          <div key={gi}>
            {group.label && !collapsed && (
              <p className="px-3 mb-2 text-[10px] uppercase tracking-widest font-semibold text-white/40">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobile}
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
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }}
                      />
                    )}
                    <item.icon
                      className={cn(
                        "h-4 w-4 shrink-0 relative z-10",
                        collapsed && "mx-auto"
                      )}
                    />
                    {!collapsed && (
                      <span className="relative z-10 truncate">
                        {item.label}
                      </span>
                    )}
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
        <div
          data-testid="sidebar-user-section"
          className={cn(
            "flex items-center",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">
                {user.name ?? "User"}
              </p>
              <p className="text-[10px] text-white/40 truncate">
                {user.email}
              </p>
            </div>
          )}
          <button
            data-testid="sidebar-signout"
            onClick={handleSignOut}
            className="p-1.5 rounded-lg hover:bg-[var(--sidebar-hover)] transition-colors shrink-0"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass"
        aria-label="Open navigation menu"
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
              onClick={closeMobile}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 bottom-0 z-50 md:hidden"
            >
              <button
                onClick={closeMobile}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/10 z-10"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4 text-white" />
              </button>
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden md:block shrink-0">{sidebarContent}</div>
    </>
  );
}
