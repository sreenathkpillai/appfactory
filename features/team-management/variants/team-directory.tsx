"use client";

import * as React from "react";
import {
  Users,
  UserPlus,
  Crown,
  Shield,
  PencilSimple,
  TrashSimple,
  EnvelopeSimple,
  DotsThree,
  MagnifyingGlass,
  CaretDown,
  CaretRight,
  X,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Role = "Admin" | "Member" | "Viewer";
type Status = "active" | "pending";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  joinedAt: string;
  avatar: string;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes collapseIn{0%{opacity:0;max-height:0;overflow:hidden}100%{opacity:1;max-height:2000px;overflow:visible}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const MEMBERS: TeamMember[] = [
  { id: "1", name: "Amara Chen", email: "amara@company.com", role: "Admin", status: "active", joinedAt: "Jan 15, 2026", avatar: "AC" },
  { id: "2", name: "Sofia Reyes", email: "sofia@company.com", role: "Admin", status: "active", joinedAt: "Mar 10, 2026", avatar: "SR" },
  { id: "3", name: "David Okafor", email: "david@company.com", role: "Member", status: "active", joinedAt: "Feb 3, 2026", avatar: "DO" },
  { id: "4", name: "Priya Sharma", email: "priya@company.com", role: "Member", status: "active", joinedAt: "Feb 18, 2026", avatar: "PS" },
  { id: "5", name: "Rashid Al-Farsi", email: "rashid@company.com", role: "Member", status: "active", joinedAt: "Mar 15, 2026", avatar: "RA" },
  { id: "6", name: "Kenji Tanaka", email: "kenji@company.com", role: "Member", status: "pending", joinedAt: "Mar 28, 2026", avatar: "KT" },
  { id: "7", name: "Marcus Johnson", email: "marcus@company.com", role: "Viewer", status: "active", joinedAt: "Mar 1, 2026", avatar: "MJ" },
  { id: "8", name: "Lena Müller", email: "lena@company.com", role: "Viewer", status: "pending", joinedAt: "Apr 1, 2026", avatar: "LM" },
];

const ROLES: Role[] = ["Admin", "Member", "Viewer"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function roleAccent(role: Role) {
  switch (role) {
    case "Admin":
      return {
        bg: "bg-secondary-100/60 dark:bg-secondary-900/30",
        border: "border-secondary-200/60 dark:border-secondary-800/60",
        icon: "text-secondary-600 dark:text-secondary-400",
        badge: "bg-secondary-100 dark:bg-secondary-900/40 text-secondary-700 dark:text-secondary-300",
        headerBg: "bg-secondary-50/50 dark:bg-secondary-950/20",
      };
    case "Member":
      return {
        bg: "bg-primary-100/60 dark:bg-primary-900/30",
        border: "border-primary-200/60 dark:border-primary-800/60",
        icon: "text-primary-600 dark:text-primary-400",
        badge: "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300",
        headerBg: "bg-primary-50/50 dark:bg-primary-950/20",
      };
    case "Viewer":
      return {
        bg: "bg-tertiary-100/60 dark:bg-tertiary-900/30",
        border: "border-tertiary-200/60 dark:border-tertiary-800/60",
        icon: "text-tertiary-600 dark:text-tertiary-400",
        badge: "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300",
        headerBg: "bg-tertiary-50/50 dark:bg-tertiary-950/20",
      };
  }
}

function roleIcon(role: Role) {
  switch (role) {
    case "Admin":
      return <Crown weight="duotone" className="w-4 h-4" />;
    case "Member":
      return <Shield weight="duotone" className="w-4 h-4" />;
    case "Viewer":
      return <Users weight="duotone" className="w-4 h-4" />;
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TeamDirectory() {
  const [members, setMembers] = React.useState<TeamMember[]>(MEMBERS);
  const [search, setSearch] = React.useState("");
  const [collapsed, setCollapsed] = React.useState<Set<Role>>(new Set());
  const [openMenu, setOpenMenu] = React.useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState<Role>("Member");

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = ROLES.map((role) => ({
    role,
    members: filtered.filter((m) => m.role === role),
  }));

  const toggleCollapse = (role: Role) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(role)) next.delete(role);
      else next.add(role);
      return next;
    });
  };

  const handleInvite = () => {
    if (!inviteEmail.trim()) return;
    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: inviteEmail.split("@")[0],
      email: inviteEmail,
      role: inviteRole,
      status: "pending",
      joinedAt: "Just now",
      avatar: inviteEmail.slice(0, 2).toUpperCase(),
    };
    setMembers((prev) => [...prev, newMember]);
    setInviteEmail("");
  };

  const handleRemove = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setOpenMenu(null);
  };

  const handleChangeRole = (id: string, newRole: Role) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role: newRole } : m))
    );
    setOpenMenu(null);
  };

  return (
    <div
      data-testid="team-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-4xl mb-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
          Team Directory
        </h1>
        <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
          Browse your organization by role. Invite new members and manage permissions.
        </p>
      </div>

      {/* Invite Section */}
      <div
        data-testid="team-management-invite-section"
        className="mx-auto max-w-4xl mb-6 rounded-xl bg-tertiary-50/40 dark:bg-tertiary-950/20 border border-tertiary-200/60 dark:border-tertiary-800/60 p-4"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
      >
        <div className="flex items-center gap-2 mb-3">
          <UserPlus weight="duotone" className="w-4.5 h-4.5 text-tertiary-600 dark:text-tertiary-400" />
          <h2 className="text-sm font-semibold text-tertiary-700 dark:text-tertiary-300">
            Invite a New Member
          </h2>
        </div>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-1">
              Email address
            </label>
            <div className="relative">
              <EnvelopeSimple weight="regular" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-primary-200 dark:border-primary-700 bg-primary-50/50 dark:bg-primary-900/50 text-primary-900 dark:text-primary-100 text-sm placeholder:text-primary-400 focus:outline-none focus:ring-2 focus:ring-tertiary-500/50"
              />
            </div>
          </div>
          <div className="w-32">
            <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-1">
              Role
            </label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as Role)}
              className="w-full px-3 py-2 rounded-lg border border-primary-200 dark:border-primary-700 bg-primary-50/50 dark:bg-primary-900/50 text-primary-900 dark:text-primary-100 text-sm focus:outline-none focus:ring-2 focus:ring-tertiary-500/50"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleInvite}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-primary-50 text-sm font-medium transition-colors duration-200"
          >
            <EnvelopeSimple weight="bold" className="w-4 h-4" />
            Send
          </button>
        </div>
      </div>

      {/* Search */}
      <div
        className="mx-auto max-w-4xl mb-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 160ms both` }}
      >
        <div className="relative" data-testid="team-management-search">
          <MagnifyingGlass weight="regular" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search across all groups..."
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-primary-200/60 dark:border-primary-800/60 bg-primary-50/50 dark:bg-primary-900/30 text-primary-900 dark:text-primary-100 text-sm placeholder:text-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          />
        </div>
      </div>

      {/* Role Groups */}
      <div className="mx-auto max-w-4xl space-y-4">
        {grouped.map((group, gi) => {
          const accent = roleAccent(group.role);
          const isCollapsed = collapsed.has(group.role);
          const testId = `team-management-group-${group.role.toLowerCase()}s`;

          return (
            <div
              key={group.role}
              data-testid={testId}
              className={`rounded-xl border ${accent.border} overflow-hidden`}
              style={{ animation: `fadeInUp 0.5s ${SPRING} ${240 + gi * 80}ms both` }}
            >
              {/* Group Header */}
              <button
                onClick={() => toggleCollapse(group.role)}
                className={`w-full flex items-center gap-3 px-4 py-3 ${accent.headerBg} hover:opacity-80 transition-opacity duration-150`}
              >
                <span className={`${accent.icon} transition-transform duration-200 ${isCollapsed ? "" : "rotate-90"}`}>
                  <CaretRight weight="bold" className="w-3.5 h-3.5" />
                </span>
                <span className={accent.icon}>
                  {roleIcon(group.role)}
                </span>
                <span className="text-sm font-semibold text-primary-900 dark:text-primary-100">
                  {group.role}s
                </span>
                <span className={`ml-auto inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${accent.badge}`}>
                  {group.members.length}
                </span>
              </button>

              {/* Member Rows */}
              {!isCollapsed && (
                <div>
                  {group.members.length === 0 ? (
                    <div className="px-4 py-6 text-center">
                      <p className="text-xs text-primary-400 dark:text-primary-500">No members in this group.</p>
                    </div>
                  ) : (
                    group.members.map((member, mi) => (
                      <div
                        key={member.id}
                        data-testid="team-management-member-row"
                        className={`flex items-center gap-3 px-4 py-3 border-t border-primary-100/60 dark:border-primary-800/40 hover:bg-primary-100/30 dark:hover:bg-primary-800/20 transition-colors duration-150 ${
                          member.status === "pending" ? "opacity-60" : ""
                        }`}
                        style={{ animation: `fadeInUp 0.3s ${SPRING} ${300 + gi * 80 + mi * 40}ms both` }}
                      >
                        {/* Avatar */}
                        <div className={`flex-shrink-0 w-9 h-9 rounded-full ${accent.bg} flex items-center justify-center`}>
                          <span className={`text-xs font-semibold ${accent.icon}`}>{member.avatar}</span>
                        </div>

                        {/* Name + Email */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-primary-900 dark:text-primary-100 truncate">
                            {member.name}
                            {member.status === "pending" && (
                              <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-tertiary-100/60 dark:bg-tertiary-900/30 text-tertiary-600 dark:text-tertiary-400">
                                Pending
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-primary-500 dark:text-primary-400 truncate">{member.email}</p>
                        </div>

                        {/* Joined */}
                        <span className="hidden sm:block text-xs text-primary-400 dark:text-primary-500 flex-shrink-0">
                          {member.joinedAt}
                        </span>

                        {/* Action Menu */}
                        <div className="relative flex-shrink-0" data-testid="team-management-action-menu">
                          <button
                            onClick={() => setOpenMenu(openMenu === member.id ? null : member.id)}
                            className="p-1.5 rounded-md hover:bg-primary-200/60 dark:hover:bg-primary-700/40 text-primary-500 dark:text-primary-400 transition-colors"
                          >
                            <DotsThree weight="bold" className="w-4 h-4" />
                          </button>

                          {openMenu === member.id && (
                            <div
                              className="absolute right-0 top-full mt-1 w-44 rounded-lg bg-primary-50 dark:bg-primary-900 border border-primary-200/60 dark:border-primary-800/60 shadow-xl z-20 py-1"
                              style={{ animation: `fadeInUp 0.2s ${SPRING} both` }}
                            >
                              <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">
                                Change Role
                              </p>
                              {ROLES.filter((r) => r !== member.role).map((r) => (
                                <button
                                  key={r}
                                  onClick={() => handleChangeRole(member.id, r)}
                                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-primary-700 dark:text-primary-300 hover:bg-primary-100/60 dark:hover:bg-primary-800/40 transition-colors"
                                >
                                  {roleIcon(r)}
                                  Set as {r}
                                </button>
                              ))}
                              <div className="my-1 border-t border-primary-200/60 dark:border-primary-800/40" />
                              <button
                                onClick={() => handleRemove(member.id)}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-900/20 transition-colors"
                              >
                                <TrashSimple weight="regular" className="w-3.5 h-3.5" />
                                Remove Member
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Click-away listener for menus */}
      {openMenu && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setOpenMenu(null)}
        />
      )}
    </div>
  );
}
