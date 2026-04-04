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
  Check,
  X,
  ArrowClockwise,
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
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:200px}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const MEMBERS: TeamMember[] = [
  { id: "1", name: "Amara Chen", email: "amara@company.com", role: "Admin", status: "active", joinedAt: "Jan 15, 2026", avatar: "AC" },
  { id: "2", name: "David Okafor", email: "david@company.com", role: "Member", status: "active", joinedAt: "Feb 3, 2026", avatar: "DO" },
  { id: "3", name: "Priya Sharma", email: "priya@company.com", role: "Member", status: "active", joinedAt: "Feb 18, 2026", avatar: "PS" },
  { id: "4", name: "Marcus Johnson", email: "marcus@company.com", role: "Viewer", status: "active", joinedAt: "Mar 1, 2026", avatar: "MJ" },
  { id: "5", name: "Sofia Reyes", email: "sofia@company.com", role: "Admin", status: "active", joinedAt: "Mar 10, 2026", avatar: "SR" },
  { id: "6", name: "Kenji Tanaka", email: "kenji@company.com", role: "Member", status: "pending", joinedAt: "Mar 28, 2026", avatar: "KT" },
  { id: "7", name: "Lena Müller", email: "lena@company.com", role: "Viewer", status: "pending", joinedAt: "Apr 1, 2026", avatar: "LM" },
];

const ROLES: Role[] = ["Admin", "Member", "Viewer"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function roleBadgeClasses(role: Role): string {
  switch (role) {
    case "Admin":
      return "bg-secondary-100 dark:bg-secondary-900/40 text-secondary-700 dark:text-secondary-300 border-secondary-200 dark:border-secondary-700";
    case "Member":
      return "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 border-primary-200 dark:border-primary-700";
    case "Viewer":
      return "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300 border-tertiary-200 dark:border-tertiary-700";
  }
}

function roleIcon(role: Role) {
  switch (role) {
    case "Admin":
      return <Crown weight="duotone" className="w-3 h-3" />;
    case "Member":
      return <Shield weight="duotone" className="w-3 h-3" />;
    case "Viewer":
      return <Users weight="duotone" className="w-3 h-3" />;
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TeamTable() {
  const [members, setMembers] = React.useState<TeamMember[]>(MEMBERS);
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<Role | "All">("All");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [showInvite, setShowInvite] = React.useState(false);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState<Role>("Member");

  const filtered = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "All" || m.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((m) => m.id)));
    }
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
    setShowInvite(false);
  };

  const handleRemove = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleBulkRoleChange = (role: Role) => {
    setMembers((prev) =>
      prev.map((m) => (selected.has(m.id) ? { ...m, role } : m))
    );
    setSelected(new Set());
  };

  const handleBulkRemove = () => {
    setMembers((prev) => prev.filter((m) => !selected.has(m.id)));
    setSelected(new Set());
  };

  return (
    <div
      data-testid="team-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-5xl mb-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
              Team Members
            </h1>
            <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
              Manage your team, assign roles, and send invitations.
            </p>
          </div>
          <button
            data-testid="team-management-invite-btn"
            onClick={() => setShowInvite(!showInvite)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-primary-50 text-sm font-medium transition-colors duration-200"
          >
            <UserPlus weight="bold" className="w-4 h-4" />
            Invite Member
          </button>
        </div>
      </div>

      {/* Invite Form */}
      {showInvite && (
        <div
          data-testid="team-management-invite-form"
          className="mx-auto max-w-5xl mb-6 rounded-xl bg-tertiary-50/50 dark:bg-tertiary-950/30 border border-tertiary-200/60 dark:border-tertiary-800/60 p-4"
          style={{ animation: `slideDown 0.3s ${SPRING} both` }}
        >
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
            <div className="w-36">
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
              className="px-4 py-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-primary-50 text-sm font-medium transition-colors"
            >
              Send Invite
            </button>
            <button
              onClick={() => setShowInvite(false)}
              className="p-2 rounded-lg hover:bg-primary-200/50 dark:hover:bg-primary-800/50 text-primary-500 transition-colors"
            >
              <X weight="bold" className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search + Filter Bar */}
      <div
        className="mx-auto max-w-5xl mb-4 flex items-center gap-3"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 100ms both` }}
      >
        <div className="relative flex-1">
          <MagnifyingGlass weight="regular" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
          <input
            data-testid="team-management-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-primary-200/60 dark:border-primary-800/60 bg-primary-50/50 dark:bg-primary-900/30 text-primary-900 dark:text-primary-100 text-sm placeholder:text-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          />
        </div>
        <div className="relative" data-testid="team-management-role-filter">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as Role | "All")}
            className="appearance-none pl-3 pr-8 py-2 rounded-lg border border-primary-200/60 dark:border-primary-800/60 bg-primary-50/50 dark:bg-primary-900/30 text-primary-900 dark:text-primary-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          >
            <option value="All">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <CaretDown weight="bold" className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary-400 pointer-events-none" />
        </div>
      </div>

      {/* Bulk Actions */}
      {selected.size > 0 && (
        <div
          data-testid="team-management-bulk-actions"
          className="mx-auto max-w-5xl mb-4 flex items-center gap-3 px-4 py-2.5 rounded-lg bg-secondary-50/70 dark:bg-secondary-950/30 border border-secondary-200/60 dark:border-secondary-800/60"
          style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}
        >
          <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">
            {selected.size} selected
          </span>
          <div className="h-4 w-px bg-secondary-300 dark:bg-secondary-700" />
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => handleBulkRoleChange(r)}
              className="px-2.5 py-1 rounded-md text-xs font-medium bg-primary-100/60 dark:bg-primary-800/40 text-primary-700 dark:text-primary-300 hover:bg-primary-200 dark:hover:bg-primary-700 transition-colors"
            >
              Set {r}
            </button>
          ))}
          <div className="h-4 w-px bg-secondary-300 dark:bg-secondary-700" />
          <button
            onClick={handleBulkRemove}
            className="px-2.5 py-1 rounded-md text-xs font-medium bg-error-100/60 dark:bg-error-900/30 text-error-600 dark:text-error-400 hover:bg-error-200 dark:hover:bg-error-800/40 transition-colors"
          >
            Remove
          </button>
        </div>
      )}

      {/* Table */}
      <div
        className="mx-auto max-w-5xl rounded-xl bg-primary-50/50 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 overflow-hidden"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 200ms both` }}
      >
        {/* Table Header */}
        <div className="grid grid-cols-[40px_1fr_1fr_100px_90px_120px_80px] gap-3 px-4 py-3 border-b border-primary-200/60 dark:border-primary-800/60 bg-primary-100/40 dark:bg-primary-900/60">
          <div className="flex items-center justify-center" data-testid="team-management-select-all">
            <button
              onClick={toggleSelectAll}
              className={`w-4 h-4 rounded border ${
                selected.size === filtered.length && filtered.length > 0
                  ? "bg-tertiary-500 border-tertiary-500"
                  : "border-primary-300 dark:border-primary-600"
              } flex items-center justify-center transition-colors`}
            >
              {selected.size === filtered.length && filtered.length > 0 && (
                <Check weight="bold" className="w-3 h-3 text-primary-50" />
              )}
            </button>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400">Name</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400">Email</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400">Role</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400">Status</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400">Joined</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400">Actions</span>
        </div>

        {/* Table Rows */}
        {filtered.map((member, i) => (
          <div
            key={member.id}
            data-testid="team-management-member-row"
            className={`grid grid-cols-[40px_1fr_1fr_100px_90px_120px_80px] gap-3 px-4 py-3 border-b border-primary-100/60 dark:border-primary-800/40 hover:bg-primary-100/40 dark:hover:bg-primary-800/20 transition-colors duration-150 ${
              member.status === "pending" ? "opacity-60" : ""
            }`}
            style={{ animation: `fadeInUp 0.4s ${SPRING} ${250 + i * 50}ms both` }}
          >
            {/* Select */}
            <div className="flex items-center justify-center">
              <button
                onClick={() => toggleSelect(member.id)}
                className={`w-4 h-4 rounded border ${
                  selected.has(member.id)
                    ? "bg-tertiary-500 border-tertiary-500"
                    : "border-primary-300 dark:border-primary-600"
                } flex items-center justify-center transition-colors`}
              >
                {selected.has(member.id) && (
                  <Check weight="bold" className="w-3 h-3 text-primary-50" />
                )}
              </button>
            </div>

            {/* Name + Avatar */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary-100 dark:bg-secondary-900/40 flex items-center justify-center">
                <span className="text-xs font-semibold text-secondary-600 dark:text-secondary-300">{member.avatar}</span>
              </div>
              <span className="text-sm font-medium text-primary-900 dark:text-primary-100 truncate">{member.name}</span>
            </div>

            {/* Email */}
            <div className="flex items-center min-w-0">
              <span className="text-sm text-primary-500 dark:text-primary-400 truncate">{member.email}</span>
            </div>

            {/* Role Badge */}
            <div className="flex items-center">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${roleBadgeClasses(member.role)}`}>
                {roleIcon(member.role)}
                {member.role}
              </span>
            </div>

            {/* Status */}
            <div className="flex items-center">
              {member.status === "active" ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-600 dark:text-accent-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-500" />
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-tertiary-600 dark:text-tertiary-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary-400" />
                  Pending
                </span>
              )}
            </div>

            {/* Joined */}
            <div className="flex items-center">
              <span className="text-xs text-primary-400 dark:text-primary-500">{member.joinedAt}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              {member.status === "pending" ? (
                <>
                  <button
                    title="Resend invite"
                    className="p-1.5 rounded-md hover:bg-primary-200/60 dark:hover:bg-primary-700/40 text-primary-500 dark:text-primary-400 transition-colors"
                  >
                    <ArrowClockwise weight="regular" className="w-3.5 h-3.5" />
                  </button>
                  <button
                    title="Revoke invite"
                    onClick={() => handleRemove(member.id)}
                    className="p-1.5 rounded-md hover:bg-error-100/60 dark:hover:bg-error-900/30 text-error-500 dark:text-error-400 transition-colors"
                  >
                    <X weight="regular" className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    title="Edit member"
                    className="p-1.5 rounded-md hover:bg-primary-200/60 dark:hover:bg-primary-700/40 text-primary-500 dark:text-primary-400 transition-colors"
                  >
                    <PencilSimple weight="regular" className="w-3.5 h-3.5" />
                  </button>
                  <button
                    title="Remove member"
                    onClick={() => handleRemove(member.id)}
                    className="p-1.5 rounded-md hover:bg-error-100/60 dark:hover:bg-error-900/30 text-error-500 dark:text-error-400 transition-colors"
                  >
                    <TrashSimple weight="regular" className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="px-4 py-12 text-center">
            <Users weight="duotone" className="w-10 h-10 mx-auto text-primary-300 dark:text-primary-600 mb-3" />
            <p className="text-sm text-primary-500 dark:text-primary-400">No team members match your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
