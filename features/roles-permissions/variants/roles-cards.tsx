"use client";

import * as React from "react";
import {
  ShieldCheck,
  Plus,
  CaretDown,
  CaretRight,
  Users,
  Trash,
  Copy,
  Crown,
  Eye,
  PencilSimple,
  Warning,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Permission {
  id: string;
  label: string;
  enabled: boolean;
}

interface RoleMember {
  initials: string;
  name: string;
  color: string;
  darkColor: string;
}

interface RoleData {
  id: string;
  name: string;
  description: string;
  userCount: number;
  hierarchyLevel: number;
  badgeColor: string;
  badgeDarkColor: string;
  ringColor: string;
  icon: typeof Crown;
  members: RoleMember[];
  permissions: Permission[];
  tags: string[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;max-height:0;padding-top:0;padding-bottom:0}100%{opacity:1;max-height:600px;padding-top:16px;padding-bottom:16px}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const DEMO_ROLES: RoleData[] = [
  {
    id: "admin",
    name: "Admin",
    description: "Full system access with user management, billing, and configuration privileges.",
    userCount: 3,
    hierarchyLevel: 1,
    badgeColor: "bg-tertiary-100 text-tertiary-700 border-tertiary-200/50",
    badgeDarkColor: "dark:bg-tertiary-900/40 dark:text-tertiary-300 dark:border-tertiary-700/30",
    ringColor: "ring-tertiary-200 dark:ring-tertiary-800/40",
    icon: Crown,
    members: [
      { initials: "SA", name: "Steve Alston", color: "bg-tertiary-200 text-tertiary-700", darkColor: "dark:bg-tertiary-800 dark:text-tertiary-300" },
      { initials: "SP", name: "Sree Pillai", color: "bg-tertiary-100 text-tertiary-600", darkColor: "dark:bg-tertiary-900 dark:text-tertiary-400" },
      { initials: "AC", name: "Amara Chen", color: "bg-tertiary-150 text-tertiary-650", darkColor: "dark:bg-tertiary-850 dark:text-tertiary-350" },
    ],
    permissions: [
      { id: "manage_users", label: "Manage Users", enabled: true },
      { id: "manage_billing", label: "Manage Billing", enabled: true },
      { id: "manage_api", label: "Manage API Keys", enabled: true },
      { id: "manage_settings", label: "System Settings", enabled: true },
      { id: "view_audit", label: "View Audit Log", enabled: true },
      { id: "delete_data", label: "Delete Data", enabled: true },
    ],
    tags: ["Full Access", "User Mgmt", "Billing", "API", "Settings"],
  },
  {
    id: "manager",
    name: "Manager",
    description: "Team management with content publishing and limited billing access.",
    userCount: 8,
    hierarchyLevel: 2,
    badgeColor: "bg-secondary-100 text-secondary-700 border-secondary-200/50",
    badgeDarkColor: "dark:bg-secondary-900/40 dark:text-secondary-300 dark:border-secondary-700/30",
    ringColor: "ring-secondary-200 dark:ring-secondary-800/40",
    icon: Users,
    members: [
      { initials: "DO", name: "David Okafor", color: "bg-secondary-200 text-secondary-700", darkColor: "dark:bg-secondary-800 dark:text-secondary-300" },
      { initials: "MP", name: "Maya Patel", color: "bg-secondary-100 text-secondary-600", darkColor: "dark:bg-secondary-900 dark:text-secondary-400" },
      { initials: "JR", name: "James Reed", color: "bg-secondary-150 text-secondary-650", darkColor: "dark:bg-secondary-850 dark:text-secondary-350" },
    ],
    permissions: [
      { id: "manage_users", label: "Manage Users", enabled: true },
      { id: "manage_billing", label: "Manage Billing", enabled: false },
      { id: "manage_api", label: "Manage API Keys", enabled: true },
      { id: "manage_settings", label: "System Settings", enabled: false },
      { id: "view_audit", label: "View Audit Log", enabled: true },
      { id: "publish_content", label: "Publish Content", enabled: true },
    ],
    tags: ["User Mgmt", "API", "Content", "Audit"],
  },
  {
    id: "member",
    name: "Member",
    description: "Standard access for day-to-day work including content editing and API usage.",
    userCount: 24,
    hierarchyLevel: 3,
    badgeColor: "bg-primary-100 text-primary-700 border-primary-200/50",
    badgeDarkColor: "dark:bg-primary-800/40 dark:text-primary-300 dark:border-primary-700/30",
    ringColor: "ring-primary-200 dark:ring-primary-800/40",
    icon: PencilSimple,
    members: [
      { initials: "LT", name: "Lena Torres", color: "bg-primary-200 text-primary-700", darkColor: "dark:bg-primary-800 dark:text-primary-300" },
      { initials: "KN", name: "Kai Nakamura", color: "bg-primary-100 text-primary-600", darkColor: "dark:bg-primary-900 dark:text-primary-400" },
      { initials: "RB", name: "Rosa Bloom", color: "bg-primary-150 text-primary-650", darkColor: "dark:bg-primary-850 dark:text-primary-350" },
    ],
    permissions: [
      { id: "manage_users", label: "Manage Users", enabled: false },
      { id: "manage_billing", label: "Manage Billing", enabled: false },
      { id: "access_api", label: "Access API", enabled: true },
      { id: "edit_content", label: "Edit Content", enabled: true },
      { id: "view_audit", label: "View Audit Log", enabled: false },
      { id: "view_reports", label: "View Reports", enabled: true },
    ],
    tags: ["Content", "API", "Reports"],
  },
  {
    id: "viewer",
    name: "Viewer",
    description: "Read-only access to content and reports. No editing or management capabilities.",
    userCount: 42,
    hierarchyLevel: 4,
    badgeColor: "bg-primary-50 text-primary-500 border-primary-100/50",
    badgeDarkColor: "dark:bg-primary-900/30 dark:text-primary-400 dark:border-primary-800/20",
    ringColor: "ring-primary-100 dark:ring-primary-900/30",
    icon: Eye,
    members: [
      { initials: "GF", name: "Grace Fung", color: "bg-primary-100 text-primary-600", darkColor: "dark:bg-primary-900 dark:text-primary-400" },
      { initials: "TW", name: "Tom Walsh", color: "bg-primary-50 text-primary-500", darkColor: "dark:bg-primary-950 dark:text-primary-500" },
    ],
    permissions: [
      { id: "view_content", label: "View Content", enabled: true },
      { id: "view_reports", label: "View Reports", enabled: true },
      { id: "manage_users", label: "Manage Users", enabled: false },
      { id: "edit_content", label: "Edit Content", enabled: false },
      { id: "access_api", label: "Access API", enabled: false },
      { id: "manage_settings", label: "System Settings", enabled: false },
    ],
    tags: ["Read Only", "Reports"],
  },
];

/* ------------------------------------------------------------------ */
/*  Toggle switch                                                      */
/* ------------------------------------------------------------------ */

function Toggle({ enabled, onToggle, label }: { enabled: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      onClick={onToggle}
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      className={cn(
        "relative w-9 h-5 rounded-full transition-all duration-200 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50",
        enabled
          ? "bg-tertiary-500 dark:bg-tertiary-600"
          : "bg-primary-200 dark:bg-primary-700"
      )}
      style={{ transition: `all 0.2s ${SPRING}` }}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200",
          enabled && "translate-x-4"
        )}
        style={{ transition: `transform 0.2s ${SPRING}` }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Role card                                                          */
/* ------------------------------------------------------------------ */

function RoleCard({ role, index }: { role: RoleData; index: number }) {
  const [expanded, setExpanded] = React.useState(false);
  const [perms, setPerms] = React.useState(role.permissions);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const RoleIcon = role.icon;

  const togglePerm = (permId: string) => {
    setPerms((prev) => prev.map((p) => (p.id === permId ? { ...p, enabled: !p.enabled } : p)));
  };

  const overflowCount = Math.max(0, role.userCount - role.members.length);

  return (
    <div
      className={cn(
        "rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden transition-all duration-300",
        "hover:shadow-md hover:shadow-primary-200/30 dark:hover:shadow-primary-900/30",
        expanded && "ring-1",
        expanded && role.ringColor
      )}
      style={{ animation: `fadeInUp 0.4s ${SPRING} ${index * 80}ms both` }}
    >
      <div className="p-5">
        {/* Card header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", role.badgeColor, role.badgeDarkColor)}>
              <RoleIcon weight="duotone" className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-50">{role.name}</h3>
                <span className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold border", role.badgeColor, role.badgeDarkColor)}>
                  Level {role.hierarchyLevel}
                </span>
              </div>
              <p className="text-[11px] text-primary-500 dark:text-primary-400 mt-0.5 leading-relaxed max-w-xs">
                {role.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              aria-label="Duplicate role"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800/40 hover:text-primary-600 dark:hover:text-primary-300 transition-all duration-150 active:scale-[0.95]"
            >
              <Copy weight="regular" className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
              aria-label="Delete role"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-error-50 dark:hover:bg-error-900/20 hover:text-error-500 dark:hover:text-error-400 transition-all duration-150 active:scale-[0.95]"
            >
              <Trash weight="regular" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Delete confirmation */}
        {showDeleteConfirm && (
          <div
            className="mb-3 p-3 rounded-lg bg-error-50/80 dark:bg-error-900/20 border border-error-200/50 dark:border-error-800/30"
            style={{ animation: `scaleIn 0.2s ${SPRING} both` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Warning weight="fill" className="w-3.5 h-3.5 text-error-500 dark:text-error-400" />
              <span className="text-[11px] font-semibold text-error-700 dark:text-error-300">
                Delete {role.name}? {role.userCount} users will be affected.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-2.5 py-1 rounded-md text-[10px] font-medium bg-error-500 text-white hover:bg-error-600 transition-colors duration-150 active:scale-[0.98]">
                Confirm Delete
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-2.5 py-1 rounded-md text-[10px] font-medium bg-primary-100 dark:bg-primary-800/40 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40 transition-colors duration-150 active:scale-[0.98]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {role.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-[9px] font-medium bg-primary-100/80 dark:bg-primary-800/30 text-primary-600 dark:text-primary-400 border border-primary-200/30 dark:border-primary-700/20"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Members */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center -space-x-2">
            {role.members.map((member) => (
              <div
                key={member.initials}
                className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-primary-900",
                  member.color,
                  member.darkColor
                )}
                title={member.name}
              >
                <span className="text-[8px] font-bold">{member.initials}</span>
              </div>
            ))}
            {overflowCount > 0 && (
              <div className="w-7 h-7 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-primary-900 bg-primary-100 dark:bg-primary-800 text-primary-500 dark:text-primary-400">
                <span className="text-[8px] font-bold">+{overflowCount}</span>
              </div>
            )}
          </div>
          <button
            aria-label="Add user to role"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800/40 transition-all duration-150 active:scale-[0.98]"
          >
            <Plus weight="bold" className="w-3 h-3" />
            Add
          </button>
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-medium text-primary-500 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-800/20 transition-all duration-150 active:scale-[0.98]"
          aria-label={expanded ? "Collapse permissions" : "Expand permissions"}
        >
          {expanded ? "Hide" : "Show"} permissions
          {expanded ? (
            <CaretDown weight="bold" className="w-3 h-3" />
          ) : (
            <CaretRight weight="bold" className="w-3 h-3" />
          )}
        </button>
      </div>

      {/* Expanded permissions */}
      {expanded && (
        <div
          className="px-5 pb-5 border-t border-primary-100/50 dark:border-primary-800/30"
          style={{ animation: `slideDown 0.3s ${SPRING} both` }}
        >
          <div className="pt-4 space-y-2.5">
            {perms.map((perm, pi) => (
              <div
                key={perm.id}
                className="flex items-center justify-between"
                style={{ animation: `fadeIn 0.2s ${SPRING} ${pi * 40}ms both` }}
              >
                <span className={cn(
                  "text-xs",
                  perm.enabled
                    ? "text-primary-700 dark:text-primary-300"
                    : "text-primary-400 dark:text-primary-500"
                )}>
                  {perm.label}
                </span>
                <Toggle enabled={perm.enabled} onToggle={() => togglePerm(perm.id)} label={perm.label} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function RolesCards() {
  return (
    <div
      data-testid="roles-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div
          className="flex items-center justify-between mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <ShieldCheck weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                Roles
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {DEMO_ROLES.length} roles &middot; {DEMO_ROLES.reduce((sum, r) => sum + r.userCount, 0)} total users
              </p>
            </div>
          </div>
        </div>

        {/* Hierarchy indicator */}
        <div
          className="flex items-center gap-2 mb-6 px-3 py-2 rounded-lg bg-white/50 dark:bg-primary-900/20 backdrop-blur-sm border border-primary-200/30 dark:border-primary-800/20 w-fit"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 60ms both` }}
        >
          <span className="text-[10px] font-medium text-primary-400 dark:text-primary-500">Hierarchy:</span>
          {DEMO_ROLES.map((role, i) => (
            <React.Fragment key={role.id}>
              <span className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold", role.badgeColor, role.badgeDarkColor)}>
                {role.name}
              </span>
              {i < DEMO_ROLES.length - 1 && (
                <CaretRight weight="bold" className="w-2.5 h-2.5 text-primary-300 dark:text-primary-600" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DEMO_ROLES.map((role, i) => (
            <RoleCard key={role.id} role={role} index={i} />
          ))}

          {/* Add role card */}
          <div
            className="rounded-xl border-2 border-dashed border-primary-200/60 dark:border-primary-700/30 flex items-center justify-center min-h-[200px] cursor-pointer hover:border-tertiary-300 dark:hover:border-tertiary-700/50 hover:bg-tertiary-50/30 dark:hover:bg-tertiary-900/10 transition-all duration-300 active:scale-[0.98] group"
            style={{ animation: `fadeInUp 0.4s ${SPRING} ${DEMO_ROLES.length * 80}ms both` }}
          >
            <div className="text-center">
              <div className="w-10 h-10 rounded-xl bg-primary-100/80 dark:bg-primary-800/30 flex items-center justify-center mx-auto mb-2 group-hover:bg-tertiary-100 dark:group-hover:bg-tertiary-900/30 transition-colors duration-200">
                <Plus weight="regular" className="w-5 h-5 text-primary-400 dark:text-primary-500 group-hover:text-tertiary-500 dark:group-hover:text-tertiary-400 transition-colors duration-200" />
              </div>
              <p className="text-xs font-medium text-primary-400 dark:text-primary-500 group-hover:text-tertiary-600 dark:group-hover:text-tertiary-400 transition-colors duration-200">
                Add Role
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
