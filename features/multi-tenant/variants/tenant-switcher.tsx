"use client";

import * as React from "react";
import {
  Buildings,
  CaretDown,
  Check,
  MagnifyingGlass,
  Plus,
  Clock,
  Crown,
  Shield,
  User,
  Users,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type OrgRole = "Owner" | "Admin" | "Member";

interface Organization {
  id: string;
  name: string;
  slug: string;
  avatar: string;
  role: OrgRole;
  memberCount: number;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes ts-fade-in{0%{opacity:0;transform:translateY(-8px) scale(.96)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes ts-fade-out{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-8px) scale(.96)}}
@keyframes ts-stagger{0%{opacity:0;transform:translateX(-6px)}100%{opacity:1;transform:translateX(0)}}
@keyframes ts-check-pop{0%{transform:scale(0)}60%{transform:scale(1.2)}100%{transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ORGS: Organization[] = [
  { id: "1", name: "Vertikals Inc.", slug: "vertikals", avatar: "VI", role: "Owner", memberCount: 12 },
  { id: "2", name: "Acme Studios", slug: "acme", avatar: "AS", role: "Admin", memberCount: 34 },
  { id: "3", name: "Northwind Labs", slug: "northwind", avatar: "NL", role: "Member", memberCount: 8 },
  { id: "4", name: "Redwood Analytics", slug: "redwood", avatar: "RA", role: "Admin", memberCount: 21 },
  { id: "5", name: "Cascade Digital", slug: "cascade", avatar: "CD", role: "Member", memberCount: 56 },
  { id: "6", name: "Summit Partners", slug: "summit", avatar: "SP", role: "Owner", memberCount: 5 },
];

const RECENT_IDS = ["2", "3", "4"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function roleBadge(role: OrgRole) {
  const styles: Record<OrgRole, string> = {
    Owner: "bg-primary-500/15 text-primary-600 dark:text-primary-400",
    Admin: "bg-secondary-500/15 text-secondary-600 dark:text-secondary-400",
    Member: "bg-tertiary-500/15 text-tertiary-600 dark:text-tertiary-400",
  };
  const icons: Record<OrgRole, React.ReactNode> = {
    Owner: <Crown size={10} weight="fill" />,
    Admin: <Shield size={10} weight="fill" />,
    Member: <User size={10} weight="fill" />,
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", styles[role])}>
      {icons[role]}
      {role}
    </span>
  );
}

function avatarColors(id: string) {
  const palette = [
    "from-primary-400 to-primary-600",
    "from-secondary-400 to-secondary-600",
    "from-tertiary-400 to-tertiary-600",
    "from-primary-300 to-secondary-500",
    "from-secondary-300 to-tertiary-500",
    "from-tertiary-300 to-primary-500",
  ];
  return palette[Number(id) % palette.length];
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TenantSwitcher() {
  const [open, setOpen] = React.useState(false);
  const [activeId, setActiveId] = React.useState("1");
  const [search, setSearch] = React.useState("");
  const [focusIdx, setFocusIdx] = React.useState(-1);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  const activeOrg = ORGS.find((o) => o.id === activeId) ?? ORGS[0];
  const recentOrgs = ORGS.filter((o) => RECENT_IDS.includes(o.id) && o.id !== activeId);

  const filtered = ORGS.filter(
    (o) =>
      o.name.toLowerCase().includes(search.toLowerCase()) ||
      o.slug.toLowerCase().includes(search.toLowerCase())
  );

  /* Close on outside click */
  React.useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* Focus search on open */
  React.useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 60);
      setFocusIdx(-1);
      setSearch("");
    }
  }, [open]);

  /* Keyboard navigation */
  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    switch (e.key) {
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "ArrowDown":
        e.preventDefault();
        setFocusIdx((prev) => Math.min(prev + 1, filtered.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setFocusIdx((prev) => Math.max(prev - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (focusIdx >= 0 && focusIdx < filtered.length) {
          setActiveId(filtered[focusIdx].id);
          setOpen(false);
        }
        break;
    }
  }

  /* Scroll focused item into view */
  React.useEffect(() => {
    if (focusIdx >= 0 && listRef.current) {
      const items = listRef.current.querySelectorAll("[data-org-item]");
      items[focusIdx]?.scrollIntoView({ block: "nearest" });
    }
  }, [focusIdx]);

  return (
    <div ref={containerRef} className="relative inline-block w-72" data-testid="tenant-switcher">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Trigger */}
      <button
        type="button"
        data-testid="tenant-switcher-trigger"
        onClick={() => setOpen((p) => !p)}
        onKeyDown={handleKeyDown}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Current organization: ${activeOrg.name}. Click to switch.`}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5",
          "transition-all duration-200",
          "hover:border-primary-500/40 hover:shadow-[0_2px_12px_rgba(var(--color-primary-500-rgb,99,102,241),.1)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50",
          "active:scale-[0.98]",
          open && "border-primary-500/40 shadow-[0_2px_12px_rgba(var(--color-primary-500-rgb,99,102,241),.12)]"
        )}
      >
        <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[11px] font-bold text-white", avatarColors(activeOrg.id))}>
          {activeOrg.avatar}
        </div>
        <div className="flex-1 text-left">
          <p className="truncate text-sm font-semibold text-text-primary">{activeOrg.name}</p>
          <p className="truncate text-[11px] text-text-muted">{activeOrg.slug}.app</p>
        </div>
        <CaretDown
          size={16}
          weight="bold"
          className={cn("shrink-0 text-text-muted transition-transform duration-300", open && "rotate-180")}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" aria-hidden="true" />

          <div
            data-testid="tenant-switcher-dropdown"
            role="listbox"
            aria-label="Organizations"
            className={cn(
              "absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-2xl border border-border",
              "bg-surface/80 shadow-[0_12px_40px_rgba(var(--color-primary-500-rgb,99,102,241),.08)]",
              "backdrop-blur-xl"
            )}
            style={{ animation: `ts-fade-in .25s ${SPRING} forwards` }}
            onKeyDown={handleKeyDown}
          >
            {/* Search */}
            <div className="border-b border-border p-3" data-testid="tenant-switcher-search">
              <div className="relative">
                <MagnifyingGlass
                  size={16}
                  weight="bold"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                />
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search organizations..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setFocusIdx(-1);
                  }}
                  className={cn(
                    "w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-8 text-sm text-text-primary placeholder:text-text-muted",
                    "transition-colors focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  )}
                  aria-label="Search organizations"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-text-muted hover:text-text-primary"
                    aria-label="Clear search"
                  >
                    <X size={14} weight="bold" />
                  </button>
                )}
              </div>
            </div>

            {/* Recent orgs */}
            {!search && recentOrgs.length > 0 && (
              <div className="border-b border-border px-3 py-2" data-testid="tenant-switcher-recent">
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  <Clock size={11} weight="bold" />
                  Recent
                </p>
                <div className="space-y-0.5">
                  {recentOrgs.map((org, idx) => (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => { setActiveId(org.id); setOpen(false); }}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors",
                        "hover:bg-primary-500/8 dark:hover:bg-primary-500/12"
                      )}
                      style={{ animation: `ts-stagger .3s ${SPRING} ${idx * 40}ms both` }}
                    >
                      <div className={cn("flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br text-[9px] font-bold text-white", avatarColors(org.id))}>
                        {org.avatar}
                      </div>
                      <span className="truncate text-xs font-medium text-text-primary">{org.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Org list */}
            <div
              ref={listRef}
              className="max-h-64 overflow-y-auto px-2 py-2"
              data-testid="tenant-switcher-org-list"
            >
              {filtered.length === 0 && (
                <p className="py-6 text-center text-sm text-text-muted">No organizations found</p>
              )}
              {filtered.map((org, idx) => {
                const isActive = org.id === activeId;
                const isFocused = idx === focusIdx;
                return (
                  <button
                    key={org.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    data-org-item
                    onClick={() => { setActiveId(org.id); setOpen(false); }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-150",
                      "hover:bg-primary-500/8 dark:hover:bg-primary-500/12",
                      "active:scale-[0.98]",
                      isFocused && "bg-primary-500/10 dark:bg-primary-500/15",
                      isActive && "bg-primary-500/6"
                    )}
                    style={{ animation: `ts-stagger .35s ${SPRING} ${idx * 50}ms both` }}
                  >
                    <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[11px] font-bold text-white shadow-sm", avatarColors(org.id))}>
                      {org.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-text-primary">{org.name}</span>
                        {roleBadge(org.role)}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                        <Users size={11} weight="bold" />
                        <span>{org.memberCount} members</span>
                      </div>
                    </div>
                    {isActive && (
                      <Check
                        size={18}
                        weight="bold"
                        className="shrink-0 text-primary-500"
                        style={{ animation: `ts-check-pop .3s ${SPRING} forwards` }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Create org */}
            <div className="border-t border-border p-2">
              <button
                type="button"
                data-testid="tenant-switcher-create-btn"
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-150",
                  "text-primary-600 dark:text-primary-400",
                  "hover:bg-primary-500/8 dark:hover:bg-primary-500/12",
                  "active:scale-[0.98]"
                )}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-dashed border-primary-500/30">
                  <Plus size={18} weight="bold" />
                </div>
                <span className="text-sm font-semibold">Create Organization</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
