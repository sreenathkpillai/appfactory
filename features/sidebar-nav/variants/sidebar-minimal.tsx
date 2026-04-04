"use client";

import * as React from "react";
import {
  House,
  ChartBar,
  Users,
  Gear,
  SignOut,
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
  House, ChartBar, Users, Gear, SignOut, Stack,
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
@keyframes dot-enter{0%{transform:scale(0);opacity:0}60%{transform:scale(1.3);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes tooltip-in{0%{opacity:0;transform:translateX(-6px) translateY(-50%)}100%{opacity:1;transform:translateX(0) translateY(-50%)}}`;

/* ------------------------------------------------------------------ */
/*  Sliding tooltip                                                    */
/* ------------------------------------------------------------------ */

function SlideTooltip({ label, visible }: { label: string; visible: boolean }) {
  if (!visible) return null;
  return (
    <span
      role="tooltip"
      className={[
        "pointer-events-none absolute left-full ml-4 top-1/2",
        "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium",
        "bg-primary-900 dark:bg-primary-100",
        "text-primary-50 dark:text-primary-900",
        "shadow-xl",
      ].join(" ")}
      style={{ animation: `tooltip-in 0.25s ${SPRING} forwards` }}
    >
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SidebarMinimal({
  appName = "App Factory",
  navItems = DEFAULT_ITEMS,
}: SidebarNavProps) {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const mainGroup = navItems.slice(0, 2);
  const mgmtGroup = navItems.slice(2);

  return (
    <aside
      data-testid="sidebar-nav"
      className={[
        "flex flex-col items-center h-screen w-14",
        "py-4 shrink-0",
        /* No background -- transparent / minimal */
      ].join(" ")}
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* ---- App icon ---- */}
      <a
        href="/"
        aria-label={appName}
        className={[
          "flex items-center justify-center w-9 h-9 rounded-xl mb-6",
          "bg-accent-500 dark:bg-accent-400",
          "hover:scale-105 active:scale-95",
          "transition-transform duration-200",
        ].join(" ")}
        style={{ transitionTimingFunction: SPRING }}
      >
        <Stack weight="bold" className="w-4 h-4 text-white dark:text-primary-950" />
      </a>

      {/* ---- Main group ---- */}
      <nav aria-label="Main navigation" className="flex flex-col items-center gap-1">
        {mainGroup.map((item, i) => (
          <NavButton
            key={item.href}
            item={item}
            idx={i}
            hoveredIdx={hoveredIdx}
            onHover={setHoveredIdx}
          />
        ))}
      </nav>

      {/* ---- Separator ---- */}
      <div className="w-5 border-t border-primary-200 dark:border-primary-700 my-3" />

      {/* ---- Management group ---- */}
      <nav aria-label="Management" className="flex flex-col items-center gap-1">
        {mgmtGroup.map((item, i) => (
          <NavButton
            key={item.href}
            item={item}
            idx={i + 100}
            hoveredIdx={hoveredIdx}
            onHover={setHoveredIdx}
          />
        ))}
      </nav>

      {/* ---- Spacer ---- */}
      <div className="flex-1" />

      {/* ---- Separator ---- */}
      <div className="w-5 border-t border-primary-200 dark:border-primary-700 mb-3" />

      {/* ---- Sign out ---- */}
      <a
        href="/logout"
        aria-label="Sign out"
        className={[
          "relative flex items-center justify-center w-10 h-10 rounded-xl",
          "text-primary-400 dark:text-primary-500",
          "hover:text-error-500 dark:hover:text-error-400",
          "transition-colors duration-200",
        ].join(" ")}
        onMouseEnter={() => setHoveredIdx(-1)}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <SignOut weight="regular" className="w-5 h-5" />
        <SlideTooltip label="Sign out" visible={hoveredIdx === -1} />
      </a>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/*  NavButton                                                          */
/* ------------------------------------------------------------------ */

function NavButton({
  item,
  idx,
  hoveredIdx,
  onHover,
}: {
  item: NavItem;
  idx: number;
  hoveredIdx: number | null;
  onHover: (idx: number | null) => void;
}) {
  return (
    <a
      href={item.href}
      aria-label={item.label}
      aria-current={item.active ? "page" : undefined}
      className={[
        "relative flex items-center justify-center w-10 h-10 rounded-xl",
        "transition-colors duration-200",
        item.active
          ? "text-accent-600 dark:text-accent-400"
          : "text-primary-400 dark:text-primary-500 hover:text-primary-700 dark:hover:text-primary-200",
      ].join(" ")}
      onMouseEnter={() => onHover(idx)}
      onMouseLeave={() => onHover(null)}
    >
      {item.icon && <NavIcon name={item.icon} className="w-5 h-5" />}

      {/* Active dot indicator */}
      {item.active && (
        <span
          className={[
            "absolute -right-0.5 top-1/2 -translate-y-1/2",
            "w-1.5 h-1.5 rounded-full",
            "bg-accent-500 dark:bg-accent-400",
          ].join(" ")}
          style={{ animation: `dot-enter 0.4s ${SPRING} forwards` }}
          aria-hidden="true"
        />
      )}

      <SlideTooltip label={item.label} visible={hoveredIdx === idx} />
    </a>
  );
}
