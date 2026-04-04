"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  Menu,
  X,
  ChevronDown,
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

function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  handler: () => void
) {
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        handler();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [ref, handler]);
}

/**
 * Sidebar Top Nav
 *
 * Horizontal top navigation bar with dropdown menus for grouped items.
 * Replaces the sidebar with a horizontal layout. Mobile uses a drawer.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - NextAuth session for user prop and signOut
 * - navGroups built from composed features
 */
export default function SidebarTopNav({ user, role, navGroups }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleSignOut = useCallback(() => {
    signOut({ callbackUrl: "/login" });
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  useClickOutside(userMenuRef, () => setUserMenuOpen(false));
  useClickOutside(dropdownRef, () => setOpenDropdown(null));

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

  return (
    <>
      {/* Top navigation bar */}
      <header
        data-testid="topnav-container"
        className="sticky top-0 z-30 w-full sidebar-gradient text-[var(--sidebar-text)] shadow-md"
      >
        <div className="flex items-center justify-between h-14 px-4 max-w-screen-2xl mx-auto">
          {/* Left: logo + nav */}
          <div className="flex items-center gap-6">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1.5 rounded-lg hover:bg-[var(--sidebar-hover)] transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Logo */}
            <Link
              href="/dashboard"
              className="text-sm font-bold tracking-tight whitespace-nowrap"
            >
              {"{{appName}}"}
            </Link>

            {/* Desktop nav items */}
            <nav
              data-testid="topnav-nav"
              ref={dropdownRef}
              className="hidden md:flex items-center gap-1"
            >
              {allGroups.map((group, gi) => {
                if (!group.label) {
                  // Ungrouped items render as direct links
                  return group.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(item.href + "/");
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                          isActive
                            ? "bg-[var(--sidebar-active)] text-white"
                            : "text-white/70 hover:text-white hover:bg-[var(--sidebar-hover)]"
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    );
                  });
                }

                // Grouped items render as dropdown
                const isGroupActive = group.items.some(
                  (item) =>
                    pathname === item.href ||
                    pathname.startsWith(item.href + "/")
                );
                const dropdownId = `group-${gi}`;
                const isOpen = openDropdown === dropdownId;

                return (
                  <div key={gi} className="relative">
                    <button
                      onClick={() =>
                        setOpenDropdown(isOpen ? null : dropdownId)
                      }
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                        isGroupActive
                          ? "bg-[var(--sidebar-active)] text-white"
                          : "text-white/70 hover:text-white hover:bg-[var(--sidebar-hover)]"
                      )}
                    >
                      {group.label}
                      <ChevronDown
                        className={cn(
                          "h-3 w-3 transition-transform",
                          isOpen && "rotate-180"
                        )}
                      />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full left-0 mt-1 w-48 rounded-lg bg-surface border border-border shadow-xl overflow-hidden z-50"
                        >
                          {group.items.map((item) => {
                            const isActive =
                              pathname === item.href ||
                              pathname.startsWith(item.href + "/");
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setOpenDropdown(null)}
                                className={cn(
                                  "flex items-center gap-2.5 px-3 py-2 text-sm transition-colors",
                                  isActive
                                    ? "bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium"
                                    : "text-text-primary hover:bg-surface-hover"
                                )}
                              >
                                <item.icon className="h-4 w-4 shrink-0" />
                                {item.label}
                              </Link>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Right: user menu */}
          <div
            data-testid="topnav-user-menu"
            ref={userMenuRef}
            className="relative hidden md:block"
          >
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-[var(--sidebar-hover)] transition-all"
            >
              <span className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold uppercase">
                {(user.name ?? user.email ?? "U").charAt(0)}
              </span>
              <span className="hidden lg:inline truncate max-w-[120px]">
                {user.name ?? user.email}
              </span>
              <ChevronDown
                className={cn(
                  "h-3 w-3 transition-transform",
                  userMenuOpen && "rotate-180"
                )}
              />
            </button>
            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full right-0 mt-1 w-56 rounded-lg bg-surface border border-border shadow-xl overflow-hidden z-50"
                >
                  <div className="px-3 py-2.5 border-b border-border">
                    <p className="text-sm font-semibold text-text-primary truncate">
                      {user.name ?? "User"}
                    </p>
                    <p className="text-xs text-text-secondary truncate">
                      {user.email}
                    </p>
                  </div>
                  <button
                    data-testid="topnav-signout"
                    onClick={handleSignOut}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-surface-hover transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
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
              className="fixed left-0 top-0 bottom-0 w-64 z-50 sidebar-gradient text-[var(--sidebar-text)] md:hidden overflow-y-auto"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <span className="text-sm font-bold tracking-tight">
                  {"{{appName}}"}
                </span>
                <button
                  onClick={closeMobile}
                  className="p-1.5 rounded-lg hover:bg-white/10"
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="py-4 px-2 space-y-6">
                {allGroups.map((group, gi) => (
                  <div key={gi}>
                    {group.label && (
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
                              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                              isActive
                                ? "bg-[var(--sidebar-active)] text-white"
                                : "text-white/60 hover:text-white hover:bg-[var(--sidebar-hover)]"
                            )}
                          >
                            <item.icon className="h-4 w-4 shrink-0" />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>

              {/* Mobile user footer */}
              <div className="border-t border-white/10 p-4">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">
                      {user.name ?? "User"}
                    </p>
                    <p className="text-[10px] text-white/40 truncate">
                      {user.email}
                    </p>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="p-1.5 rounded-lg hover:bg-[var(--sidebar-hover)] transition-colors shrink-0"
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
