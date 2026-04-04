"use client";

import * as React from "react";
import {
  House,
  ChartBar,
  Users,
  Gear,
  SignOut,
  CaretLeft,
  CaretRight,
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
const EXPANDED_W = "250px";
const COLLAPSED_W = "64px";

/* ------------------------------------------------------------------ */
/*  Tooltip                                                            */
/* ------------------------------------------------------------------ */

function Tooltip({ label, visible }: { label: string; visible: boolean }) {
  return (
    <span
      role="tooltip"
      className={[
        "pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2",
        "whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium",
        "bg-primary-900 dark:bg-primary-100 text-primary-50 dark:text-primary-900",
        "shadow-lg transition-all duration-200",
        visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-1",
      ].join(" ")}
      style={{ transitionTimingFunction: SPRING }}
    >
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SidebarCollapsible({
  appName = "App Factory",
  navItems = DEFAULT_ITEMS,
}: SidebarNavProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const mainItems = navItems.filter((i) => i.icon !== "Gear");
  const mgmtItems = navItems.filter((i) => i.icon === "Users" || i.icon === "Gear");

  /* Use full list when groups overlap — keep it simple for consumers */
  const useGroups = mgmtItems.length > 0 && mainItems.length !== navItems.length;

  return (
    <aside
      data-testid="sidebar-nav"
      style={{
        width: collapsed ? COLLAPSED_W : EXPANDED_W,
        transitionTimingFunction: SPRING,
      }}
      className={[
        "flex flex-col h-screen border-r",
        "bg-white dark:bg-primary-950",
        "border-primary-100 dark:border-primary-800",
        "transition-[width] duration-500",
      ].join(" ")}
    >
      {/* ---- Header ---- */}
      <div className="flex items-center gap-3 px-4 h-16 shrink-0 overflow-hidden">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent-500 dark:bg-accent-400 shrink-0">
          <Stack weight="bold" className="w-4 h-4 text-white dark:text-primary-950" />
        </div>
        <span
          className={[
            "text-sm font-semibold text-primary-900 dark:text-primary-50 truncate",
            "transition-opacity duration-300",
            collapsed ? "opacity-0" : "opacity-100",
          ].join(" ")}
          style={{ transitionTimingFunction: SPRING }}
        >
          {appName}
        </span>
      </div>

      {/* ---- Navigation ---- */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1" aria-label="Main navigation">
        {!useGroups && (
          <NavGroup
            items={navItems}
            collapsed={collapsed}
            hoveredIdx={hoveredIdx}
            onHover={setHoveredIdx}
            idxOffset={0}
          />
        )}
        {useGroups && (
          <>
            <GroupLabel label="Main" collapsed={collapsed} />
            <NavGroup items={mainItems} collapsed={collapsed} hoveredIdx={hoveredIdx} onHover={setHoveredIdx} idxOffset={0} />
            <div className="my-3 mx-2 border-t border-primary-100 dark:border-primary-800" />
            <GroupLabel label="Management" collapsed={collapsed} />
            <NavGroup items={mgmtItems} collapsed={collapsed} hoveredIdx={hoveredIdx} onHover={setHoveredIdx} idxOffset={100} />
          </>
        )}
      </nav>

      {/* ---- Footer ---- */}
      <div className="px-2 pb-3 space-y-1">
        <div className="mx-2 border-t border-primary-100 dark:border-primary-800 mb-3" />
        <a
          href="/logout"
          className={[
            "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
            "text-primary-500 dark:text-primary-400",
            "hover:text-error-600 dark:hover:text-error-400",
            "hover:bg-error-50 dark:hover:bg-error-950/50",
            "transition-colors duration-200",
          ].join(" ")}
          onMouseEnter={() => setHoveredIdx(-1)}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <SignOut weight="regular" className="w-5 h-5 shrink-0" />
          <span className={collapsed ? "sr-only" : "truncate"}>Sign out</span>
          {collapsed && <Tooltip label="Sign out" visible={hoveredIdx === -1} />}
        </a>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={[
            "flex items-center justify-center w-full rounded-lg py-2",
            "text-primary-400 dark:text-primary-500",
            "hover:bg-primary-50 dark:hover:bg-primary-900",
            "hover:text-primary-700 dark:hover:text-primary-200",
            "transition-colors duration-200",
          ].join(" ")}
        >
          {collapsed ? (
            <CaretRight weight="bold" className="w-4 h-4" />
          ) : (
            <CaretLeft weight="bold" className="w-4 h-4" />
          )}
        </button>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/*  Group label                                                        */
/* ------------------------------------------------------------------ */

function GroupLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  return (
    <span
      className={[
        "block px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest",
        "text-primary-400 dark:text-primary-500",
        "transition-opacity duration-300",
        collapsed ? "opacity-0 h-0 overflow-hidden" : "opacity-100",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  NavGroup                                                           */
/* ------------------------------------------------------------------ */

function NavGroup({
  items,
  collapsed,
  hoveredIdx,
  onHover,
  idxOffset,
}: {
  items: NavItem[];
  collapsed: boolean;
  hoveredIdx: number | null;
  onHover: (idx: number | null) => void;
  idxOffset: number;
}) {
  return (
    <>
      {items.map((item, i) => {
        const idx = idxOffset + i;
        return (
          <a
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={[
              "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
              "transition-colors duration-200",
              item.active
                ? "bg-primary-100 dark:bg-primary-800 text-primary-900 dark:text-primary-50"
                : "text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900 hover:text-primary-900 dark:hover:text-primary-100",
            ].join(" ")}
            onMouseEnter={() => onHover(idx)}
            onMouseLeave={() => onHover(null)}
          >
            {item.icon && <NavIcon name={item.icon} className="w-5 h-5 shrink-0" />}
            <span className={collapsed ? "sr-only" : "truncate"}>{item.label}</span>
            {collapsed && <Tooltip label={item.label} visible={hoveredIdx === idx} />}
          </a>
        );
      })}
    </>
  );
}
