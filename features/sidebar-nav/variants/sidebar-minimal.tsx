"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  Menu,
  X,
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
 * Sidebar Minimal
 *
 * Slim icon-only sidebar that expands on hover to reveal labels.
 * Tooltip labels show on icon hover when collapsed.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - NextAuth session for user prop and signOut
 * - navGroups built from composed features
 */
export default function SidebarMinimal({ user, role, navGroups }: SidebarProps) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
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

  const flatItems = allGroups.flatMap((g) => g.items);

  const sidebarContent = (
    <div
      data-testid="sidebar-container"
      className={cn(
        "flex flex-col h-full sidebar-gradient text-[var(--sidebar-text)] transition-all duration-300",
        expanded ? "w-48" : "w-16"
      )}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {/* Logo area */}
      <div className="flex items-center justify-center h-14 border-b border-white/10">
        <LayoutDashboard className="h-5 w-5 shrink-0" />
      </div>

      {/* Navigation */}
      <nav data-testid="sidebar-nav" className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {flatItems.map((item) => {
          const isActive =
            pathname === item.href ||
            pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobile}
              className={cn(
                "group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? "bg-[var(--sidebar-active)] text-white"
                  : "text-white/60 hover:text-white hover:bg-[var(--sidebar-hover)]"
              )}
              title={!expanded ? item.label : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="minimal-active"
                  className="absolute inset-0 rounded-lg bg-[var(--sidebar-active)]"
                  transition={{
                    type: "spring",
                    stiffness: 350,
                    damping: 30,
                  }}
                />
              )}
              <item.icon className="h-4 w-4 shrink-0 relative z-10" />
              <AnimatePresence>
                {expanded && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="relative z-10 truncate whitespace-nowrap overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {/* Tooltip when collapsed */}
              {!expanded && (
                <span className="absolute left-full ml-2 px-2 py-1 rounded-md bg-neutral-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-lg">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer — sign out only */}
      <div className="border-t border-white/10 p-2">
        <button
          data-testid="sidebar-signout"
          onClick={handleSignOut}
          className={cn(
            "group relative flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-[var(--sidebar-hover)] transition-all"
          )}
          title={!expanded ? "Sign out" : undefined}
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <AnimatePresence>
            {expanded && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="truncate whitespace-nowrap overflow-hidden"
              >
                Sign out
              </motion.span>
            )}
          </AnimatePresence>
          {!expanded && (
            <span className="absolute left-full ml-2 px-2 py-1 rounded-md bg-neutral-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-lg">
              Sign out
            </span>
          )}
        </button>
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
