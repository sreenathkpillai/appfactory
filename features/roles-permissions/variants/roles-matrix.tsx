"use client";

import * as React from "react";
import {
  ShieldCheck,
  Check,
  X,
  Minus,
  CaretDown,
  CaretRight,
  Plus,
  FloppyDisk,
  ArrowCounterClockwise,
  Users,
  Lock,
  CurrencyDollar,
  Code,
  Article,
  Gear,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type PermState = "granted" | "denied" | "partial";

interface Permission {
  id: string;
  label: string;
  group: string;
}

interface Role {
  id: string;
  name: string;
  userCount: number;
  color: string;
  darkColor: string;
}

type MatrixState = Record<string, Record<string, PermState>>;

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes pulseRing{0%{box-shadow:0 0 0 0 var(--ring-color)}70%{box-shadow:0 0 0 6px transparent}100%{box-shadow:0 0 0 0 transparent}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const GROUP_ICONS: Record<string, typeof Users> = {
  "User Management": Users,
  Billing: CurrencyDollar,
  API: Code,
  Content: Article,
  Settings: Gear,
};

const ROLES: Role[] = [
  { id: "admin", name: "Admin", userCount: 3, color: "bg-tertiary-100 text-tertiary-700", darkColor: "dark:bg-tertiary-900/40 dark:text-tertiary-300" },
  { id: "manager", name: "Manager", userCount: 8, color: "bg-secondary-100 text-secondary-700", darkColor: "dark:bg-secondary-900/40 dark:text-secondary-300" },
  { id: "member", name: "Member", userCount: 24, color: "bg-primary-100 text-primary-700", darkColor: "dark:bg-primary-800/40 dark:text-primary-300" },
  { id: "viewer", name: "Viewer", userCount: 42, color: "bg-primary-50 text-primary-500", darkColor: "dark:bg-primary-900/30 dark:text-primary-400" },
];

const PERMISSIONS: Permission[] = [
  { id: "view_users", label: "View Users", group: "User Management" },
  { id: "edit_users", label: "Edit Users", group: "User Management" },
  { id: "delete_users", label: "Delete Users", group: "User Management" },
  { id: "invite_users", label: "Invite Users", group: "User Management" },
  { id: "view_billing", label: "View Billing", group: "Billing" },
  { id: "manage_billing", label: "Manage Billing", group: "Billing" },
  { id: "access_api", label: "Access API", group: "API" },
  { id: "manage_api_keys", label: "Manage API Keys", group: "API" },
  { id: "view_content", label: "View Content", group: "Content" },
  { id: "edit_content", label: "Edit Content", group: "Content" },
  { id: "publish_content", label: "Publish Content", group: "Content" },
  { id: "manage_settings", label: "Manage Settings", group: "Settings" },
];

const GROUPS = [...new Set(PERMISSIONS.map((p) => p.group))];

function buildInitialMatrix(): MatrixState {
  const m: MatrixState = {};
  const defaults: Record<string, Record<string, PermState>> = {
    admin: { view_users: "granted", edit_users: "granted", delete_users: "granted", invite_users: "granted", view_billing: "granted", manage_billing: "granted", access_api: "granted", manage_api_keys: "granted", view_content: "granted", edit_content: "granted", publish_content: "granted", manage_settings: "granted" },
    manager: { view_users: "granted", edit_users: "granted", delete_users: "denied", invite_users: "granted", view_billing: "granted", manage_billing: "denied", access_api: "granted", manage_api_keys: "partial", view_content: "granted", edit_content: "granted", publish_content: "granted", manage_settings: "partial" },
    member: { view_users: "granted", edit_users: "partial", delete_users: "denied", invite_users: "denied", view_billing: "denied", manage_billing: "denied", access_api: "granted", manage_api_keys: "denied", view_content: "granted", edit_content: "granted", publish_content: "denied", manage_settings: "denied" },
    viewer: { view_users: "granted", edit_users: "denied", delete_users: "denied", invite_users: "denied", view_billing: "denied", manage_billing: "denied", access_api: "denied", manage_api_keys: "denied", view_content: "granted", edit_content: "denied", publish_content: "denied", manage_settings: "denied" },
  };
  for (const role of ROLES) {
    m[role.id] = defaults[role.id] ?? {};
  }
  return m;
}

/* ------------------------------------------------------------------ */
/*  Cell component                                                     */
/* ------------------------------------------------------------------ */

function PermCell({
  state,
  onToggle,
  isRowHovered,
  isColHovered,
}: {
  state: PermState;
  onToggle: () => void;
  isRowHovered: boolean;
  isColHovered: boolean;
}) {
  const icon =
    state === "granted" ? (
      <Check weight="bold" className="w-3.5 h-3.5 text-success-600 dark:text-success-400" />
    ) : state === "denied" ? (
      <X weight="bold" className="w-3.5 h-3.5 text-error-500 dark:text-error-400" />
    ) : (
      <Minus weight="bold" className="w-3.5 h-3.5 text-warning-500 dark:text-warning-400" />
    );

  const bg =
    state === "granted"
      ? "bg-success-50 dark:bg-success-900/30"
      : state === "denied"
        ? "bg-error-50 dark:bg-error-900/20"
        : "bg-warning-50 dark:bg-warning-900/20";

  return (
    <td
      className={cn(
        "px-4 py-2.5 text-center transition-colors duration-150",
        (isRowHovered || isColHovered) && "bg-primary-50/60 dark:bg-primary-800/15"
      )}
    >
      <button
        onClick={onToggle}
        aria-label={`Permission: ${state}`}
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center mx-auto transition-all duration-200 active:scale-[0.92]",
          bg,
          "hover:shadow-sm hover:shadow-primary-200/40 dark:hover:shadow-primary-900/40",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50 dark:focus-visible:ring-tertiary-500/50"
        )}
        style={{ transition: `all 0.2s ${SPRING}` }}
      >
        {icon}
      </button>
    </td>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function RolesMatrix() {
  const [matrix, setMatrix] = React.useState<MatrixState>(buildInitialMatrix);
  const [savedMatrix, setSavedMatrix] = React.useState<MatrixState>(buildInitialMatrix);
  const [collapsedGroups, setCollapsedGroups] = React.useState<Set<string>>(new Set());
  const [hoveredRow, setHoveredRow] = React.useState<string | null>(null);
  const [hoveredCol, setHoveredCol] = React.useState<string | null>(null);

  const hasChanges = JSON.stringify(matrix) !== JSON.stringify(savedMatrix);

  const togglePerm = (roleId: string, permId: string) => {
    setMatrix((prev) => {
      const next = { ...prev, [roleId]: { ...prev[roleId] } };
      const cycle: Record<PermState, PermState> = { granted: "denied", denied: "partial", partial: "granted" };
      next[roleId][permId] = cycle[next[roleId][permId]];
      return next;
    });
  };

  const toggleGroup = (group: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  const handleSave = () => setSavedMatrix(JSON.parse(JSON.stringify(matrix)));
  const handleDiscard = () => setMatrix(JSON.parse(JSON.stringify(savedMatrix)));

  return (
    <div
      data-testid="roles-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-6xl">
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
                Permission Matrix
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {ROLES.length} roles &middot; {PERMISSIONS.length} permissions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasChanges && (
              <span
                className="px-2 py-1 rounded-md text-[10px] font-semibold bg-warning-100 dark:bg-warning-900/30 text-warning-700 dark:text-warning-300"
                style={{ animation: `scaleIn 0.25s ${SPRING} both` }}
              >
                Unsaved changes
              </span>
            )}
            <button
              onClick={handleDiscard}
              disabled={!hasChanges}
              aria-label="Discard changes"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-100 dark:bg-primary-800/40 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.98]"
            >
              <ArrowCounterClockwise weight="bold" className="w-3.5 h-3.5" />
              Discard
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges}
              aria-label="Save changes"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-tertiary-600 dark:bg-tertiary-500 text-white hover:bg-tertiary-700 dark:hover:bg-tertiary-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.98] shadow-sm shadow-tertiary-300/40 dark:shadow-tertiary-900/40"
            >
              <FloppyDisk weight="bold" className="w-3.5 h-3.5" />
              Save
            </button>
            <button
              aria-label="Create custom role"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-300 hover:bg-secondary-200 dark:hover:bg-secondary-800/40 transition-all duration-150 active:scale-[0.98]"
            >
              <Plus weight="bold" className="w-3.5 h-3.5" />
              Create Custom Role
            </button>
          </div>
        </div>

        {/* Matrix table */}
        <div
          className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-primary-200/50 dark:border-primary-800/40">
                  <th className="px-4 py-3 text-[10px] uppercase tracking-wider font-semibold text-primary-500 dark:text-primary-400 min-w-[200px]">
                    Permission
                  </th>
                  {ROLES.map((role) => (
                    <th
                      key={role.id}
                      className={cn(
                        "px-4 py-3 text-center min-w-[120px] transition-colors duration-150",
                        hoveredCol === role.id && "bg-primary-50/60 dark:bg-primary-800/15"
                      )}
                      onMouseEnter={() => setHoveredCol(role.id)}
                      onMouseLeave={() => setHoveredCol(null)}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className={cn("px-2 py-0.5 rounded-md text-[10px] font-bold", role.color, role.darkColor)}>
                          {role.name}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[9px] text-primary-400 dark:text-primary-500">
                          <Users weight="regular" className="w-2.5 h-2.5" />
                          {role.userCount}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GROUPS.map((group, gi) => {
                  const GroupIcon = GROUP_ICONS[group] ?? Lock;
                  const isCollapsed = collapsedGroups.has(group);
                  const groupPerms = PERMISSIONS.filter((p) => p.group === group);

                  return (
                    <React.Fragment key={group}>
                      {/* Group header */}
                      <tr
                        className="border-b border-primary-100/50 dark:border-primary-800/30 cursor-pointer hover:bg-primary-50/50 dark:hover:bg-primary-800/10 transition-colors duration-150"
                        onClick={() => toggleGroup(group)}
                        style={{ animation: `fadeInUp 0.3s ${SPRING} ${gi * 40}ms both` }}
                      >
                        <td colSpan={ROLES.length + 1} className="px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            {isCollapsed ? (
                              <CaretRight weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                            ) : (
                              <CaretDown weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                            )}
                            <GroupIcon weight="duotone" className="w-4 h-4 text-primary-500 dark:text-primary-400" />
                            <span className="text-xs font-semibold text-primary-700 dark:text-primary-300">
                              {group}
                            </span>
                            <span className="text-[9px] text-primary-400 dark:text-primary-500">
                              {groupPerms.length} permissions
                            </span>
                          </div>
                        </td>
                      </tr>

                      {/* Permission rows */}
                      {!isCollapsed &&
                        groupPerms.map((perm, pi) => (
                          <tr
                            key={perm.id}
                            className={cn(
                              "border-b border-primary-100/30 dark:border-primary-800/20 transition-colors duration-150",
                              hoveredRow === perm.id && "bg-primary-50/60 dark:bg-primary-800/15"
                            )}
                            onMouseEnter={() => setHoveredRow(perm.id)}
                            onMouseLeave={() => setHoveredRow(null)}
                            style={{ animation: `fadeInUp 0.25s ${SPRING} ${(gi * 40) + (pi * 25)}ms both` }}
                          >
                            <td className="px-4 py-2.5 pl-10">
                              <span className="text-xs text-primary-700 dark:text-primary-300">
                                {perm.label}
                              </span>
                            </td>
                            {ROLES.map((role) => (
                              <PermCell
                                key={role.id}
                                state={matrix[role.id][perm.id]}
                                onToggle={() => togglePerm(role.id, perm.id)}
                                isRowHovered={hoveredRow === perm.id}
                                isColHovered={hoveredCol === role.id}
                              />
                            ))}
                          </tr>
                        ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Legend */}
        <div
          className="mt-4 flex items-center gap-4"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 200ms both` }}
        >
          <span className="text-[10px] text-primary-400 dark:text-primary-500 font-medium">Legend:</span>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-success-50 dark:bg-success-900/30 flex items-center justify-center">
              <Check weight="bold" className="w-3 h-3 text-success-600 dark:text-success-400" />
            </div>
            <span className="text-[10px] text-primary-500 dark:text-primary-400">Granted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-error-50 dark:bg-error-900/20 flex items-center justify-center">
              <X weight="bold" className="w-3 h-3 text-error-500 dark:text-error-400" />
            </div>
            <span className="text-[10px] text-primary-500 dark:text-primary-400">Denied</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-warning-50 dark:bg-warning-900/20 flex items-center justify-center">
              <Minus weight="bold" className="w-3 h-3 text-warning-500 dark:text-warning-400" />
            </div>
            <span className="text-[10px] text-primary-500 dark:text-primary-400">Partial</span>
          </div>
        </div>
      </div>
    </div>
  );
}
