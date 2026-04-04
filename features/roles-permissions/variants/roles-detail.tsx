"use client";

import * as React from "react";
import {
  ShieldCheck,
  MagnifyingGlass,
  PencilSimple,
  Users,
  Lock,
  CurrencyDollar,
  Code,
  Article,
  Gear,
  Trash,
  Warning,
  ArrowBendDownRight,
  Calendar,
  Check,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type TabId = "permissions" | "members";

interface PermissionItem {
  id: string;
  label: string;
  enabled: boolean;
  inherited: boolean;
  overridden: boolean;
}

interface PermissionGroup {
  name: string;
  icon: typeof Users;
  permissions: PermissionItem[];
}

interface Member {
  id: string;
  name: string;
  initials: string;
  email: string;
  assignedDate: string;
  avatarColor: string;
  avatarDarkColor: string;
}

interface RoleData {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  modifiedAt: string;
  userCount: number;
  inheritsFrom: string | null;
  badgeColor: string;
  badgeDarkColor: string;
  permissionGroups: PermissionGroup[];
  members: Member[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{0%{opacity:0;transform:translateX(-10px)}100%{opacity:1;transform:translateX(0)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes slideIn{0%{opacity:0;transform:translateX(8px)}100%{opacity:1;transform:translateX(0)}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

function makePerms(allGranted: boolean, inheritsFrom: string | null): PermissionGroup[] {
  const base = [
    {
      name: "User Management",
      icon: Users,
      permissions: [
        { id: "view_users", label: "View Users", enabled: true, inherited: !!inheritsFrom, overridden: false },
        { id: "edit_users", label: "Edit Users", enabled: allGranted, inherited: false, overridden: false },
        { id: "delete_users", label: "Delete Users", enabled: allGranted, inherited: false, overridden: false },
        { id: "invite_users", label: "Invite Users", enabled: allGranted, inherited: false, overridden: false },
      ],
    },
    {
      name: "Billing",
      icon: CurrencyDollar,
      permissions: [
        { id: "view_billing", label: "View Billing", enabled: allGranted, inherited: false, overridden: false },
        { id: "manage_billing", label: "Manage Billing", enabled: allGranted, inherited: false, overridden: false },
      ],
    },
    {
      name: "API",
      icon: Code,
      permissions: [
        { id: "access_api", label: "Access API", enabled: allGranted || !!inheritsFrom, inherited: !!inheritsFrom, overridden: false },
        { id: "manage_api_keys", label: "Manage API Keys", enabled: allGranted, inherited: false, overridden: false },
      ],
    },
    {
      name: "Content",
      icon: Article,
      permissions: [
        { id: "view_content", label: "View Content", enabled: true, inherited: !!inheritsFrom, overridden: false },
        { id: "edit_content", label: "Edit Content", enabled: allGranted || !!inheritsFrom, inherited: !!inheritsFrom, overridden: false },
        { id: "publish_content", label: "Publish Content", enabled: allGranted, inherited: false, overridden: false },
      ],
    },
    {
      name: "Settings",
      icon: Gear,
      permissions: [
        { id: "manage_settings", label: "Manage Settings", enabled: allGranted, inherited: false, overridden: false },
      ],
    },
  ];
  return base;
}

const DEMO_ROLES: RoleData[] = [
  {
    id: "admin",
    name: "Admin",
    description: "Full system access with all management privileges",
    createdAt: "2025-11-15",
    modifiedAt: "2026-04-02",
    userCount: 3,
    inheritsFrom: null,
    badgeColor: "bg-tertiary-100 text-tertiary-700",
    badgeDarkColor: "dark:bg-tertiary-900/40 dark:text-tertiary-300",
    permissionGroups: makePerms(true, null),
    members: [
      { id: "m1", name: "Steve Alston", initials: "SA", email: "steve@vertikals.io", assignedDate: "2025-11-15", avatarColor: "bg-tertiary-200 text-tertiary-700", avatarDarkColor: "dark:bg-tertiary-800 dark:text-tertiary-300" },
      { id: "m2", name: "Sree Pillai", initials: "SP", email: "sree@vertikals.io", assignedDate: "2025-11-15", avatarColor: "bg-tertiary-100 text-tertiary-600", avatarDarkColor: "dark:bg-tertiary-900 dark:text-tertiary-400" },
      { id: "m3", name: "Amara Chen", initials: "AC", email: "amara@company.io", assignedDate: "2026-01-08", avatarColor: "bg-secondary-200 text-secondary-700", avatarDarkColor: "dark:bg-secondary-800 dark:text-secondary-300" },
    ],
  },
  {
    id: "manager",
    name: "Manager",
    description: "Team management with content and reporting access",
    createdAt: "2025-11-20",
    modifiedAt: "2026-03-28",
    userCount: 8,
    inheritsFrom: "Member",
    badgeColor: "bg-secondary-100 text-secondary-700",
    badgeDarkColor: "dark:bg-secondary-900/40 dark:text-secondary-300",
    permissionGroups: makePerms(false, "Member"),
    members: [
      { id: "m4", name: "David Okafor", initials: "DO", email: "david@company.io", assignedDate: "2025-12-01", avatarColor: "bg-secondary-200 text-secondary-700", avatarDarkColor: "dark:bg-secondary-800 dark:text-secondary-300" },
      { id: "m5", name: "Maya Patel", initials: "MP", email: "maya@company.io", assignedDate: "2026-01-15", avatarColor: "bg-secondary-100 text-secondary-600", avatarDarkColor: "dark:bg-secondary-900 dark:text-secondary-400" },
      { id: "m6", name: "James Reed", initials: "JR", email: "james@company.io", assignedDate: "2026-02-10", avatarColor: "bg-primary-200 text-primary-700", avatarDarkColor: "dark:bg-primary-800 dark:text-primary-300" },
    ],
  },
  {
    id: "member",
    name: "Member",
    description: "Standard access for day-to-day operations",
    createdAt: "2025-11-20",
    modifiedAt: "2026-03-15",
    userCount: 24,
    inheritsFrom: "Viewer",
    badgeColor: "bg-primary-100 text-primary-700",
    badgeDarkColor: "dark:bg-primary-800/40 dark:text-primary-300",
    permissionGroups: makePerms(false, "Viewer"),
    members: [
      { id: "m7", name: "Lena Torres", initials: "LT", email: "lena@company.io", assignedDate: "2025-12-10", avatarColor: "bg-primary-200 text-primary-700", avatarDarkColor: "dark:bg-primary-800 dark:text-primary-300" },
      { id: "m8", name: "Kai Nakamura", initials: "KN", email: "kai@company.io", assignedDate: "2026-01-20", avatarColor: "bg-primary-100 text-primary-600", avatarDarkColor: "dark:bg-primary-900 dark:text-primary-400" },
    ],
  },
  {
    id: "viewer",
    name: "Viewer",
    description: "Read-only access to content and reports",
    createdAt: "2025-11-20",
    modifiedAt: "2026-02-28",
    userCount: 42,
    inheritsFrom: null,
    badgeColor: "bg-primary-50 text-primary-500",
    badgeDarkColor: "dark:bg-primary-900/30 dark:text-primary-400",
    permissionGroups: makePerms(false, null),
    members: [
      { id: "m9", name: "Grace Fung", initials: "GF", email: "grace@company.io", assignedDate: "2026-01-05", avatarColor: "bg-primary-100 text-primary-600", avatarDarkColor: "dark:bg-primary-900 dark:text-primary-400" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Toggle switch                                                      */
/* ------------------------------------------------------------------ */

function Toggle({
  enabled,
  onToggle,
  label,
  disabled,
}: {
  enabled: boolean;
  onToggle: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onToggle}
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      disabled={disabled}
      className={cn(
        "relative w-9 h-5 rounded-full transition-all duration-200 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50",
        enabled ? "bg-tertiary-500 dark:bg-tertiary-600" : "bg-primary-200 dark:bg-primary-700",
        disabled && "opacity-50 cursor-not-allowed"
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
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function RolesDetail() {
  const [activeRoleId, setActiveRoleId] = React.useState("admin");
  const [sidebarSearch, setSidebarSearch] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<TabId>("permissions");
  const [editingName, setEditingName] = React.useState(false);
  const [roleName, setRoleName] = React.useState("");
  const [permState, setPermState] = React.useState<Record<string, boolean>>({});

  const activeRole = DEMO_ROLES.find((r) => r.id === activeRoleId) ?? DEMO_ROLES[0];

  React.useEffect(() => {
    setRoleName(activeRole.name);
    const state: Record<string, boolean> = {};
    for (const group of activeRole.permissionGroups) {
      for (const perm of group.permissions) {
        state[perm.id] = perm.enabled;
      }
    }
    setPermState(state);
    setEditingName(false);
    setActiveTab("permissions");
  }, [activeRoleId, activeRole.name, activeRole.permissionGroups]);

  const filteredRoles = DEMO_ROLES.filter((r) =>
    !sidebarSearch || r.name.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  const togglePerm = (permId: string) => {
    setPermState((prev) => ({ ...prev, [permId]: !prev[permId] }));
  };

  const TABS: { id: TabId; label: string; icon: typeof Lock }[] = [
    { id: "permissions", label: "Permissions", icon: Lock },
    { id: "members", label: `Members (${activeRole.members.length})`, icon: Users },
  ];

  return (
    <div
      data-testid="roles-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-6xl">
        {/* Page header */}
        <div
          className="flex items-center gap-3 mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
            <ShieldCheck weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
              Role Editor
            </h1>
            <p className="text-xs text-primary-500 dark:text-primary-400">
              Configure permissions and manage role members
            </p>
          </div>
        </div>

        {/* Split panel */}
        <div
          className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
        >
          {/* Left sidebar */}
          <div className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden">
            <div className="p-3">
              <div className="relative mb-3">
                <MagnifyingGlass className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
                <input
                  type="text"
                  placeholder="Search roles..."
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  aria-label="Search roles"
                  className="w-full pl-8 pr-3 py-2 rounded-lg text-xs bg-primary-50/80 dark:bg-primary-800/30 border border-primary-200/40 dark:border-primary-700/30 text-primary-800 dark:text-primary-200 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400/50 transition-shadow duration-150"
                />
              </div>

              <div className="space-y-1">
                {filteredRoles.map((role, i) => (
                  <button
                    key={role.id}
                    onClick={() => setActiveRoleId(role.id)}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all duration-150 active:scale-[0.98]",
                      activeRoleId === role.id
                        ? "bg-tertiary-50 dark:bg-tertiary-900/20 border border-tertiary-200/50 dark:border-tertiary-800/30"
                        : "hover:bg-primary-50 dark:hover:bg-primary-800/20 border border-transparent"
                    )}
                    style={{ animation: `fadeInLeft 0.3s ${SPRING} ${i * 40}ms both` }}
                    aria-label={`Select role: ${role.name}`}
                  >
                    <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0", role.badgeColor, role.badgeDarkColor)}>
                      <ShieldCheck weight="duotone" className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className={cn(
                        "text-xs font-medium truncate",
                        activeRoleId === role.id
                          ? "text-tertiary-700 dark:text-tertiary-300"
                          : "text-primary-700 dark:text-primary-300"
                      )}>
                        {role.name}
                      </p>
                      <p className="text-[9px] text-primary-400 dark:text-primary-500">
                        {role.userCount} users
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div className="rounded-xl bg-white/70 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden">
            {/* Role header */}
            <div className="p-5 border-b border-primary-200/50 dark:border-primary-800/40">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {editingName ? (
                    <input
                      type="text"
                      value={roleName}
                      onChange={(e) => setRoleName(e.target.value)}
                      onBlur={() => setEditingName(false)}
                      onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
                      autoFocus
                      className="text-lg font-semibold text-primary-900 dark:text-primary-50 bg-transparent border-b-2 border-tertiary-400 dark:border-tertiary-500 focus:outline-none px-0 py-0"
                      aria-label="Edit role name"
                    />
                  ) : (
                    <h2
                      className="text-lg font-semibold text-primary-900 dark:text-primary-50 cursor-pointer hover:text-tertiary-600 dark:hover:text-tertiary-400 transition-colors duration-150 group flex items-center gap-1.5"
                      onClick={() => setEditingName(true)}
                    >
                      {roleName}
                      <PencilSimple weight="regular" className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                    </h2>
                  )}
                  <span className={cn("px-2 py-0.5 rounded-md text-[10px] font-bold", activeRole.badgeColor, activeRole.badgeDarkColor)}>
                    {activeRole.userCount} users
                  </span>
                </div>
              </div>

              <p className="text-xs text-primary-500 dark:text-primary-400 mb-3">
                {activeRole.description}
              </p>

              <div className="flex items-center gap-4 text-[10px] text-primary-400 dark:text-primary-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar weight="regular" className="w-3 h-3" />
                  Created {activeRole.createdAt}
                </span>
                <span className="inline-flex items-center gap-1">
                  <PencilSimple weight="regular" className="w-3 h-3" />
                  Modified {activeRole.modifiedAt}
                </span>
              </div>

              {activeRole.inheritsFrom && (
                <div
                  className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-secondary-50/80 dark:bg-secondary-900/20 border border-secondary-200/40 dark:border-secondary-800/20"
                  style={{ animation: `fadeIn 0.3s ${SPRING} both` }}
                >
                  <ArrowBendDownRight weight="regular" className="w-3.5 h-3.5 text-secondary-500 dark:text-secondary-400" />
                  <span className="text-[10px] font-medium text-secondary-600 dark:text-secondary-400">
                    Inherits from: {activeRole.inheritsFrom}
                  </span>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-primary-200/50 dark:border-primary-800/40">
              {TABS.map((tab) => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-5 py-3 text-xs font-medium transition-all duration-150 border-b-2 -mb-px",
                      activeTab === tab.id
                        ? "border-tertiary-500 dark:border-tertiary-400 text-tertiary-600 dark:text-tertiary-400"
                        : "border-transparent text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                    )}
                    aria-label={tab.label}
                  >
                    <TabIcon weight={activeTab === tab.id ? "duotone" : "regular"} className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab content */}
            <div className="p-5">
              {activeTab === "permissions" && (
                <div className="space-y-5" style={{ animation: `slideIn 0.3s ${SPRING} both` }}>
                  {activeRole.permissionGroups.map((group, gi) => {
                    const GroupIcon = group.icon;
                    return (
                      <div
                        key={group.name}
                        style={{ animation: `fadeIn 0.3s ${SPRING} ${gi * 50}ms both` }}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <GroupIcon weight="duotone" className="w-4 h-4 text-primary-500 dark:text-primary-400" />
                          <h3 className="text-xs font-semibold text-primary-700 dark:text-primary-300">
                            {group.name}
                          </h3>
                        </div>
                        <div className="space-y-2 pl-6">
                          {group.permissions.map((perm) => (
                            <div
                              key={perm.id}
                              className="flex items-center justify-between py-1.5"
                            >
                              <div className="flex items-center gap-2">
                                <span className={cn(
                                  "text-xs",
                                  permState[perm.id]
                                    ? "text-primary-700 dark:text-primary-300"
                                    : "text-primary-400 dark:text-primary-500"
                                )}>
                                  {perm.label}
                                </span>
                                {perm.inherited && (
                                  <span className="px-1.5 py-0.5 rounded text-[8px] font-semibold bg-secondary-50 dark:bg-secondary-900/20 text-secondary-500 dark:text-secondary-400">
                                    inherited
                                  </span>
                                )}
                                {perm.overridden && (
                                  <span className="px-1.5 py-0.5 rounded text-[8px] font-semibold bg-warning-50 dark:bg-warning-900/20 text-warning-600 dark:text-warning-400">
                                    overridden
                                  </span>
                                )}
                              </div>
                              <Toggle
                                enabled={permState[perm.id] ?? false}
                                onToggle={() => togglePerm(perm.id)}
                                label={perm.label}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === "members" && (
                <div style={{ animation: `slideIn 0.3s ${SPRING} both` }}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-primary-200/50 dark:border-primary-800/40">
                          <th className="px-3 py-2.5 text-[10px] uppercase tracking-wider font-semibold text-primary-500 dark:text-primary-400">User</th>
                          <th className="px-3 py-2.5 text-[10px] uppercase tracking-wider font-semibold text-primary-500 dark:text-primary-400">Email</th>
                          <th className="px-3 py-2.5 text-[10px] uppercase tracking-wider font-semibold text-primary-500 dark:text-primary-400">Assigned</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeRole.members.map((member, mi) => (
                          <tr
                            key={member.id}
                            className="border-b border-primary-100/30 dark:border-primary-800/20 hover:bg-primary-50/50 dark:hover:bg-primary-800/10 transition-colors duration-150"
                            style={{ animation: `fadeIn 0.25s ${SPRING} ${mi * 40}ms both` }}
                          >
                            <td className="px-3 py-2.5">
                              <div className="flex items-center gap-2">
                                <div className={cn("w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0", member.avatarColor, member.avatarDarkColor)}>
                                  <span className="text-[8px] font-bold">{member.initials}</span>
                                </div>
                                <span className="text-xs font-medium text-primary-800 dark:text-primary-200">{member.name}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-xs text-primary-500 dark:text-primary-400">{member.email}</td>
                            <td className="px-3 py-2.5 text-xs text-primary-400 dark:text-primary-500 tabular-nums">{member.assignedDate}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Danger zone */}
            <div className="mx-5 mb-5 p-4 rounded-xl border border-error-200/50 dark:border-error-800/30 bg-error-50/30 dark:bg-error-900/10">
              <div className="flex items-center gap-2 mb-2">
                <Warning weight="fill" className="w-4 h-4 text-error-500 dark:text-error-400" />
                <h3 className="text-xs font-semibold text-error-700 dark:text-error-300">Danger Zone</h3>
              </div>
              <p className="text-[11px] text-error-600/80 dark:text-error-400/80 mb-3">
                Deleting this role will remove it permanently. {activeRole.userCount} users will lose their current access level and be downgraded to Viewer.
              </p>
              <button
                aria-label="Delete role"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-error-500 text-white hover:bg-error-600 transition-all duration-150 active:scale-[0.98] shadow-sm shadow-error-300/40 dark:shadow-error-900/40"
              >
                <Trash weight="bold" className="w-3.5 h-3.5" />
                Delete {activeRole.name} Role
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
