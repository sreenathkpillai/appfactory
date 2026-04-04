"use client";

import * as React from "react";
import {
  House,
  ChartBar,
  Users,
  Gear,
  List,
  X,
  SignOut,
  UserCircle,
  Stack,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface NavItem {
  label: string;
  icon?: string;
  href: string;
  active?: boolean;
}

interface SidebarNavProps {
  appName?: string;
  navItems?: NavItem[];
}

/* ------------------------------------------------------------------ */
/*  Icon registry                                                      */
/* ------------------------------------------------------------------ */

const ICON_MAP: Record<string, React.ElementType> = {
  House, ChartBar, Users, Gear, SignOut, UserCircle, Stack,
};

function NavIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? House;
  return <Icon weight="regular" className={className} />;
}

/* ------------------------------------------------------------------ */
/*  Defaults                                                           */
/* ------------------------------------------------------------------ */

const DEFAULT_ITEMS: NavItem[] = [
  { label: "Dashboard", icon: "House", href: "/dashboard", active: true },
  { label: "Analytics", icon: "ChartBar", href: "/analytics" },
  { label: "Users", icon: "Users", href: "/users" },
  { label: "Settings", icon: "Gear", href: "/settings" },
];

/* ------------------------------------------------------------------ */
/*  Design tokens                                                      */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes underline-slide{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes panel-down{0%{opacity:0;transform:translateY(-8px)}100%{opacity:1;transform:translateY(0)}}`;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SidebarTopNav({
  appName = "App Factory",
  navItems = DEFAULT_ITEMS,
}: SidebarNavProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const userMenuRef = React.useRef<HTMLDivElement>(null);

  /* Close user menu on outside click */
  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header
      data-testid="sidebar-nav"
      className={[
        "sticky top-0 z-50 w-full",
        "border-b border-primary-200/60 dark:border-primary-800/60",
        /* Glassmorphism */
        "bg-white/80 dark:bg-primary-950/80 backdrop-blur-xl",
      ].join(" ")}
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* ---- Left: logo ---- */}
        <a href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent-500 dark:bg-accent-400">
            <Stack weight="bold" className="w-4 h-4 text-white dark:text-primary-950" />
          </div>
          <span className="text-sm font-semibold text-primary-900 dark:text-primary-50 hidden sm:block">
            {appName}
          </span>
        </a>

        {/* ---- Center: desktop nav ---- */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={[
                "relative flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium",
                "transition-colors duration-200",
                item.active
                  ? "text-primary-900 dark:text-primary-50"
                  : "text-primary-500 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200",
              ].join(" ")}
            >
              {item.icon && <NavIcon name={item.icon} className="w-4 h-4" />}
              {item.label}

              {/* Active underline */}
              {item.active && (
                <span
                  className={[
                    "absolute bottom-0 left-3 right-3 h-0.5 rounded-full",
                    "bg-accent-500 dark:bg-accent-400",
                  ].join(" ")}
                  style={{
                    animation: `underline-slide 0.35s ${SPRING} forwards`,
                    transformOrigin: "left",
                  }}
                  aria-hidden="true"
                />
              )}
            </a>
          ))}
        </nav>

        {/* ---- Right: user + mobile toggle ---- */}
        <div className="flex items-center gap-2">
          {/* User avatar / dropdown trigger */}
          <div ref={userMenuRef} className="relative hidden md:block">
            <button
              onClick={() => setUserMenuOpen((o) => !o)}
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
              className={[
                "flex items-center justify-center w-8 h-8 rounded-full",
                "bg-primary-100 dark:bg-primary-800",
                "text-primary-600 dark:text-primary-300",
                "hover:bg-primary-200 dark:hover:bg-primary-700",
                "transition-colors duration-200",
              ].join(" ")}
            >
              <UserCircle weight="fill" className="w-5 h-5" />
            </button>

            {userMenuOpen && (
              <div
                className={[
                  "absolute right-0 top-full mt-2 w-44 rounded-xl",
                  "border border-primary-200/80 dark:border-primary-700/80",
                  "bg-white dark:bg-primary-900 shadow-xl",
                  "py-1",
                ].join(" ")}
                style={{ animation: `panel-down 0.2s ${SPRING} forwards` }}
                role="menu"
              >
                <a
                  href="/profile"
                  role="menuitem"
                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-primary-700 dark:text-primary-200 hover:bg-primary-50 dark:hover:bg-primary-800 transition-colors duration-150"
                >
                  <UserCircle weight="regular" className="w-4 h-4" />
                  Profile
                </a>
                <a
                  href="/settings"
                  role="menuitem"
                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-primary-700 dark:text-primary-200 hover:bg-primary-50 dark:hover:bg-primary-800 transition-colors duration-150"
                >
                  <Gear weight="regular" className="w-4 h-4" />
                  Settings
                </a>
                <div className="my-1 border-t border-primary-100 dark:border-primary-800" />
                <a
                  href="/logout"
                  role="menuitem"
                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-950/50 transition-colors duration-150"
                >
                  <SignOut weight="regular" className="w-4 h-4" />
                  Sign out
                </a>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className={[
              "md:hidden flex items-center justify-center w-9 h-9 rounded-lg",
              "text-primary-600 dark:text-primary-300",
              "hover:bg-primary-100 dark:hover:bg-primary-800",
              "transition-colors duration-200",
            ].join(" ")}
          >
            {mobileOpen ? (
              <X weight="bold" className="w-5 h-5" />
            ) : (
              <List weight="bold" className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* ---- Mobile slide-down panel ---- */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={[
            "md:hidden border-t border-primary-100 dark:border-primary-800",
            "bg-white/95 dark:bg-primary-950/95 backdrop-blur-lg",
            "px-4 pb-4 pt-2",
          ].join(" ")}
          style={{ animation: `panel-down 0.25s ${SPRING} forwards` }}
        >
          <div className="space-y-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={[
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                  "transition-colors duration-200",
                  item.active
                    ? "bg-primary-100 dark:bg-primary-800 text-primary-900 dark:text-primary-50"
                    : "text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900",
                ].join(" ")}
              >
                {item.icon && <NavIcon name={item.icon} className="w-5 h-5" />}
                {item.label}
              </a>
            ))}
            <div className="my-2 border-t border-primary-100 dark:border-primary-800" />
            <a
              href="/logout"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-950/50 transition-colors duration-200"
            >
              <SignOut weight="regular" className="w-5 h-5" />
              Sign out
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
