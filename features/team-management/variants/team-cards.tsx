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
  X,
  MagnifyingGlass,
  Clock,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Role = "Admin" | "Member" | "Viewer";
type Status = "active" | "pending";
type FilterTab = "All" | Role | "Pending";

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
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes overlayIn{0%{opacity:0}100%{opacity:1}}`;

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
  { id: "8", name: "Rashid Al-Farsi", email: "rashid@company.com", role: "Member", status: "active", joinedAt: "Mar 15, 2026", avatar: "RA" },
];

const ROLES: Role[] = ["Admin", "Member", "Viewer"];
const FILTER_TABS: FilterTab[] = ["All", "Admin", "Member", "Viewer", "Pending"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function roleBadgeClasses(role: Role): string {
  switch (role) {
    case "Admin":
      return "bg-secondary-100 dark:bg-secondary-900/40 text-secondary-700 dark:text-secondary-300";
    case "Member":
      return "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300";
    case "Viewer":
      return "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300";
  }
}

function roleIcon(role: Role) {
  switch (role) {
    case "Admin":
      return <Crown weight="duotone" className="w-3.5 h-3.5" />;
    case "Member":
      return <Shield weight="duotone" className="w-3.5 h-3.5" />;
    case "Viewer":
      return <Users weight="duotone" className="w-3.5 h-3.5" />;
  }
}

function avatarGradient(name: string): string {
  const hash = name.charCodeAt(0) % 3;
  switch (hash) {
    case 0:
      return "from-secondary-400 to-secondary-600 dark:from-secondary-500 dark:to-secondary-700";
    case 1:
      return "from-tertiary-400 to-tertiary-600 dark:from-tertiary-500 dark:to-tertiary-700";
    default:
      return "from-primary-400 to-primary-600 dark:from-primary-500 dark:to-primary-700";
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TeamCards() {
  const [members, setMembers] = React.useState<TeamMember[]>(MEMBERS);
  const [activeTab, setActiveTab] = React.useState<FilterTab>("All");
  const [showInviteModal, setShowInviteModal] = React.useState(false);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState<Role>("Member");

  const filtered = members.filter((m) => {
    if (activeTab === "All") return true;
    if (activeTab === "Pending") return m.status === "pending";
    return m.role === activeTab;
  });

  const stats = {
    total: members.length,
    admins: members.filter((m) => m.role === "Admin").length,
    pending: members.filter((m) => m.status === "pending").length,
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
    setInviteRole("Member");
    setShowInviteModal(false);
  };

  const handleRemove = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div
      data-testid="team-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-6xl mb-6"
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
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-primary-50 text-sm font-medium transition-colors duration-200"
          >
            <UserPlus weight="bold" className="w-4 h-4" />
            Invite Member
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div
        data-testid="team-management-stats-row"
        className="mx-auto max-w-6xl mb-6 grid grid-cols-3 gap-4"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
      >
        {[
          { label: "Total Members", value: stats.total, icon: Users, color: "primary" },
          { label: "Admins", value: stats.admins, icon: Crown, color: "secondary" },
          { label: "Pending Invites", value: stats.pending, icon: Clock, color: "tertiary" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary-100/40 dark:bg-primary-900/30 border border-primary-200/60 dark:border-primary-800/60"
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center bg-${stat.color}-100 dark:bg-${stat.color}-900/40`}>
                <Icon weight="duotone" className={`w-4.5 h-4.5 text-${stat.color}-600 dark:text-${stat.color}-400`} />
              </div>
              <div>
                <p className="text-lg font-bold text-primary-900 dark:text-primary-50 tabular-nums">{stat.value}</p>
                <p className="text-xs text-primary-500 dark:text-primary-400">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div
        data-testid="team-management-filter-tabs"
        className="mx-auto max-w-6xl mb-6 flex items-center gap-1 p-1 rounded-lg bg-primary-100/50 dark:bg-primary-900/30 border border-primary-200/40 dark:border-primary-800/40 w-fit"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 160ms both` }}
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
              activeTab === tab
                ? "bg-primary-50 dark:bg-primary-800 text-primary-900 dark:text-primary-100 shadow-sm"
                : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Card Grid */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((member, i) => (
          <div
            key={member.id}
            data-testid="team-management-member-card"
            className={`group relative rounded-xl border border-primary-200/60 dark:border-primary-800/60 bg-primary-50/50 dark:bg-primary-900/30 backdrop-blur-sm p-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 ${
              member.status === "pending" ? "opacity-70" : ""
            }`}
            style={{ animation: `fadeInUp 0.4s ${SPRING} ${200 + i * 60}ms both` }}
          >
            {/* Hover Actions */}
            <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button
                title="Edit role"
                className="p-1.5 rounded-md bg-primary-100/80 dark:bg-primary-800/80 hover:bg-primary-200 dark:hover:bg-primary-700 text-primary-600 dark:text-primary-300 transition-colors"
              >
                <PencilSimple weight="regular" className="w-3.5 h-3.5" />
              </button>
              <button
                title="Remove member"
                onClick={() => handleRemove(member.id)}
                className="p-1.5 rounded-md bg-error-100/80 dark:bg-error-900/40 hover:bg-error-200 dark:hover:bg-error-800/50 text-error-600 dark:text-error-400 transition-colors"
              >
                <TrashSimple weight="regular" className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Avatar */}
            <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${avatarGradient(member.name)} flex items-center justify-center mb-3`}>
              <span className="text-sm font-bold text-primary-50">{member.avatar}</span>
            </div>

            {/* Name */}
            <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-100 truncate">
              {member.name}
            </h3>

            {/* Email */}
            <p className="text-xs text-primary-500 dark:text-primary-400 truncate mt-0.5">
              {member.email}
            </p>

            {/* Role Badge + Status */}
            <div className="flex items-center gap-2 mt-3">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${roleBadgeClasses(member.role)}`}>
                {roleIcon(member.role)}
                {member.role}
              </span>
              {member.status === "pending" && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-tertiary-100/60 dark:bg-tertiary-900/30 text-tertiary-600 dark:text-tertiary-400">
                  Pending
                </span>
              )}
            </div>

            {/* Joined Date */}
            <p className="text-xs text-primary-400 dark:text-primary-500 mt-3">
              Joined {member.joinedAt}
            </p>
          </div>
        ))}

        {/* Empty State */}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center">
            <Users weight="duotone" className="w-10 h-10 mx-auto text-primary-300 dark:text-primary-600 mb-3" />
            <p className="text-sm text-primary-500 dark:text-primary-400">No team members in this category.</p>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div
          data-testid="team-management-invite-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ animation: `overlayIn 0.2s ease both` }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-primary-950/40 dark:bg-primary-950/60 backdrop-blur-sm"
            onClick={() => setShowInviteModal(false)}
          />

          {/* Modal */}
          <div
            className="relative w-full max-w-md rounded-2xl bg-primary-50 dark:bg-primary-900 border border-primary-200/60 dark:border-primary-800/60 shadow-2xl p-6"
            style={{ animation: `fadeInScale 0.3s ${SPRING} both` }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-50">
                Invite Team Member
              </h2>
              <button
                onClick={() => setShowInviteModal(false)}
                className="p-1.5 rounded-lg hover:bg-primary-200/60 dark:hover:bg-primary-800/60 text-primary-500 transition-colors"
              >
                <X weight="bold" className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <EnvelopeSimple weight="regular" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@company.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-primary-200 dark:border-primary-700 bg-primary-50/50 dark:bg-primary-800/50 text-primary-900 dark:text-primary-100 text-sm placeholder:text-primary-400 focus:outline-none focus:ring-2 focus:ring-tertiary-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-primary-600 dark:text-primary-400 mb-1.5">
                  Role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      onClick={() => setInviteRole(r)}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-all duration-200 ${
                        inviteRole === r
                          ? "border-tertiary-400 dark:border-tertiary-600 bg-tertiary-50 dark:bg-tertiary-900/30 text-tertiary-700 dark:text-tertiary-300"
                          : "border-primary-200 dark:border-primary-700 text-primary-600 dark:text-primary-400 hover:border-primary-300 dark:hover:border-primary-600"
                      }`}
                    >
                      {roleIcon(r)}
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleInvite}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-primary-50 text-sm font-medium transition-colors duration-200"
              >
                <EnvelopeSimple weight="bold" className="w-4 h-4" />
                Send Invitation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
