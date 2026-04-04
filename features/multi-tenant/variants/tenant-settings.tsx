"use client";

import * as React from "react";
import {
  Buildings,
  Camera,
  CaretDown,
  Check,
  Crown,
  EnvelopeSimple,
  GearSix,
  Globe,
  LinkSimple,
  Palette,
  PencilSimple,
  Shield,
  TrashSimple,
  User,
  UserPlus,
  Users,
  Warning,
  ArrowsLeftRight,
  X,
  Clock,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type MemberRole = "Owner" | "Admin" | "Member" | "Viewer";

interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  avatar: string;
}

interface PendingInvite {
  id: string;
  email: string;
  role: MemberRole;
  sentAt: string;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes ts-fade-up{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes ts-shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ORG_PROFILE = {
  name: "Vertikals Inc.",
  slug: "vertikals",
  description: "AI development and enablement platform for modern teams.",
  logo: "VI",
  timezone: "America/New_York",
  language: "English",
  dateFormat: "MM/DD/YYYY",
  primaryColor: "#6366f1",
  customDomain: "app.vertikals.io",
};

const MEMBERS: Member[] = [
  { id: "1", name: "Steve Alston", email: "steve@vertikals.io", role: "Owner", avatar: "SA" },
  { id: "2", name: "Sreenath Pillai", email: "sreenath@vertikals.io", role: "Owner", avatar: "SP" },
  { id: "3", name: "Amara Chen", email: "amara@vertikals.io", role: "Admin", avatar: "AC" },
  { id: "4", name: "David Okafor", email: "david@vertikals.io", role: "Member", avatar: "DO" },
  { id: "5", name: "Priya Sharma", email: "priya@vertikals.io", role: "Member", avatar: "PS" },
  { id: "6", name: "Marcus Johnson", email: "marcus@vertikals.io", role: "Viewer", avatar: "MJ" },
];

const PENDING: PendingInvite[] = [
  { id: "p1", email: "kenji@example.com", role: "Member", sentAt: "2 hours ago" },
  { id: "p2", email: "lena@example.com", role: "Viewer", sentAt: "1 day ago" },
];

const TIMEZONES = ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "Europe/London", "Asia/Tokyo"];
const LANGUAGES = ["English", "Spanish", "French", "German", "Japanese"];
const DATE_FORMATS = ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function roleIcon(role: MemberRole) {
  const map: Record<MemberRole, React.ReactNode> = {
    Owner: <Crown size={12} weight="fill" className="text-primary-500" />,
    Admin: <Shield size={12} weight="fill" className="text-secondary-500" />,
    Member: <User size={12} weight="fill" className="text-tertiary-500" />,
    Viewer: <User size={12} weight="fill" className="text-text-muted" />,
  };
  return map[role];
}

function avatarGradient(id: string) {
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
/*  Section wrapper                                                    */
/* ------------------------------------------------------------------ */

function Section({
  title,
  icon,
  delay,
  testId,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  delay: number;
  testId?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-testid={testId}
      className="rounded-2xl border border-border bg-surface p-6"
      style={{ animation: `ts-fade-up .5s ${SPRING} ${delay}s both` }}
    >
      <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-text-primary">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Select dropdown                                                    */
/* ------------------------------------------------------------------ */

function SelectField({ label, value, options }: { label: string; value: string; options: string[] }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-text-muted uppercase tracking-wider">{label}</label>
      <div className="relative">
        <select
          defaultValue={value}
          className={cn(
            "w-full appearance-none rounded-xl border border-border bg-surface px-4 py-2.5 pr-10 text-sm font-medium text-text-primary",
            "transition-colors focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          )}
          aria-label={label}
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <CaretDown size={14} weight="bold" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TenantSettings() {
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  return (
    <div data-testid="tenant-settings" className="mx-auto max-w-4xl space-y-6 p-6">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div style={{ animation: `ts-fade-up .5s ${SPRING} both` }}>
        <h1 className="text-2xl font-bold text-text-primary">Organization Settings</h1>
        <p className="mt-1 text-sm text-text-muted">Manage your organization profile, members, and preferences.</p>
      </div>

      {/* Profile */}
      <Section title="Organization Profile" icon={<Buildings size={20} weight="duotone" className="text-primary-500" />} delay={0.05} testId="tenant-settings-profile">
        <div className="flex flex-col gap-6 sm:flex-row">
          {/* Logo */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative group">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 text-2xl font-bold text-white shadow-lg shadow-primary-500/20">
                {ORG_PROFILE.logo}
              </div>
              <button
                type="button"
                className={cn(
                  "absolute inset-0 flex items-center justify-center rounded-2xl bg-surface/60 backdrop-blur-sm",
                  "opacity-0 transition-opacity group-hover:opacity-100"
                )}
                aria-label="Upload organization logo"
              >
                <Camera size={24} weight="duotone" className="text-text-primary" />
              </button>
            </div>
            <span className="text-[10px] font-medium text-text-muted">Click to upload</span>
          </div>
          {/* Fields */}
          <div className="flex-1 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-muted uppercase tracking-wider">Name</label>
              <input
                type="text"
                defaultValue={ORG_PROFILE.name}
                className={cn(
                  "w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary",
                  "transition-colors focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                )}
                aria-label="Organization name"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-muted uppercase tracking-wider">Slug / URL</label>
                <div className="flex items-center rounded-xl border border-border bg-surface-hover">
                  <span className="pl-4 text-sm text-text-muted">app.example.com/</span>
                  <input
                    type="text"
                    defaultValue={ORG_PROFILE.slug}
                    className="flex-1 bg-transparent px-1 py-2.5 text-sm font-medium text-text-primary focus:outline-none"
                    aria-label="Organization slug"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-muted uppercase tracking-wider">Description</label>
                <input
                  type="text"
                  defaultValue={ORG_PROFILE.description}
                  className={cn(
                    "w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-text-primary",
                    "transition-colors focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  )}
                  aria-label="Organization description"
                />
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* General Settings */}
      <Section title="General" icon={<GearSix size={20} weight="duotone" className="text-secondary-500" />} delay={0.1}>
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField label="Timezone" value={ORG_PROFILE.timezone} options={TIMEZONES} />
          <SelectField label="Language" value={ORG_PROFILE.language} options={LANGUAGES} />
          <SelectField label="Date Format" value={ORG_PROFILE.dateFormat} options={DATE_FORMATS} />
        </div>
      </Section>

      {/* Branding */}
      <Section title="Branding" icon={<Palette size={20} weight="duotone" className="text-tertiary-500" />} delay={0.15} testId="tenant-settings-branding">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-muted uppercase tracking-wider">Primary Color</label>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2.5">
              <div
                className="h-6 w-6 rounded-lg border border-border shadow-sm"
                style={{ backgroundColor: ORG_PROFILE.primaryColor }}
              />
              <span className="text-sm font-medium text-text-primary">{ORG_PROFILE.primaryColor}</span>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-muted uppercase tracking-wider">Custom Domain</label>
            <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5">
              <Globe size={16} weight="duotone" className="text-text-muted" />
              <span className="text-sm font-medium text-text-primary">{ORG_PROFILE.customDomain}</span>
              <LinkSimple size={14} className="ml-auto text-primary-500" />
            </div>
          </div>
        </div>
      </Section>

      {/* Members */}
      <Section title="Members" icon={<Users size={20} weight="duotone" className="text-primary-500" />} delay={0.2} testId="tenant-settings-members">
        {/* Invite */}
        <div data-testid="tenant-settings-invite" className="mb-5 flex flex-col gap-3 rounded-xl border border-dashed border-primary-500/30 bg-primary-500/5 p-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-semibold text-text-muted uppercase tracking-wider">Invite by Email</label>
            <input
              type="email"
              placeholder="colleague@company.com"
              className={cn(
                "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted",
                "focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              )}
              aria-label="Invite email address"
            />
          </div>
          <div className="w-full sm:w-36">
            <label className="mb-1.5 block text-xs font-semibold text-text-muted uppercase tracking-wider">Role</label>
            <div className="relative">
              <select
                defaultValue="Member"
                className="w-full appearance-none rounded-lg border border-border bg-surface px-3 py-2 pr-8 text-sm font-medium text-text-primary focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                aria-label="Invite role"
              >
                <option>Admin</option>
                <option>Member</option>
                <option>Viewer</option>
              </select>
              <CaretDown size={12} weight="bold" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
            </div>
          </div>
          <button
            type="button"
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white",
              "transition-all hover:bg-primary-600 active:scale-[0.98]",
              "shadow-md shadow-primary-500/20"
            )}
          >
            <UserPlus size={16} weight="bold" />
            Send Invite
          </button>
        </div>

        {/* Members table */}
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-hover">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Member</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Role</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {MEMBERS.map((member, idx) => (
                <tr
                  key={member.id}
                  className="border-b border-border last:border-b-0 transition-colors hover:bg-primary-500/4 dark:hover:bg-primary-500/6"
                  style={{ animation: `ts-fade-up .4s ${SPRING} ${0.25 + idx * 0.04}s both` }}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br text-[10px] font-bold text-white", avatarGradient(member.id))}>
                        {member.avatar}
                      </div>
                      <div>
                        <p className="font-medium text-text-primary">{member.name}</p>
                        <p className="text-xs text-text-muted">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {roleIcon(member.role)}
                      <span className="text-sm font-medium text-text-primary">{member.role}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {member.role !== "Owner" && (
                      <button
                        type="button"
                        className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                        aria-label={`Remove ${member.name}`}
                      >
                        <TrashSimple size={16} weight="bold" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pending invites */}
        {PENDING.length > 0 && (
          <div className="mt-5" data-testid="tenant-settings-pending">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-text-muted">
              <Clock size={14} weight="bold" />
              Pending Invites ({PENDING.length})
            </h4>
            <div className="space-y-2">
              {PENDING.map((invite) => (
                <div
                  key={invite.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface-hover px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <EnvelopeSimple size={16} weight="duotone" className="text-primary-500" />
                    <div>
                      <p className="text-sm font-medium text-text-primary">{invite.email}</p>
                      <p className="text-[11px] text-text-muted">
                        {invite.role} &middot; Sent {invite.sentAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-primary-600 dark:text-primary-400 transition-colors hover:bg-primary-500/10"
                    >
                      Resend
                    </button>
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                      aria-label={`Revoke invite for ${invite.email}`}
                    >
                      <X size={14} weight="bold" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* Danger Zone */}
      <Section title="Danger Zone" icon={<Warning size={20} weight="duotone" className="text-red-500" />} delay={0.3} testId="tenant-settings-danger-zone">
        <div className="space-y-4">
          {/* Transfer ownership */}
          <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-text-primary">Transfer Ownership</p>
              <p className="text-xs text-text-muted">Transfer this organization to another member.</p>
            </div>
            <button
              type="button"
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400",
                "transition-all hover:bg-red-500/10 active:scale-[0.98]"
              )}
            >
              <ArrowsLeftRight size={16} weight="bold" />
              Transfer
            </button>
          </div>

          {/* Delete org */}
          <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-text-primary">Delete Organization</p>
              <p className="text-xs text-text-muted">Permanently delete this organization and all its data.</p>
            </div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white",
                  "transition-all hover:bg-red-600 active:scale-[0.98]",
                  "shadow-md shadow-red-500/20"
                )}
              >
                <TrashSimple size={16} weight="bold" />
                Delete
              </button>
            ) : (
              <div
                className="flex items-center gap-2"
                style={{ animation: `ts-shake .4s ${SPRING}` }}
              >
                <span className="text-xs font-medium text-red-600 dark:text-red-400">Are you sure?</span>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-hover"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* Save */}
      <div
        className="flex justify-end"
        style={{ animation: `ts-fade-up .5s ${SPRING} .35s both` }}
      >
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 text-sm font-semibold text-white",
            "transition-all hover:bg-primary-600 active:scale-[0.98]",
            "shadow-lg shadow-primary-500/25"
          )}
        >
          <Check size={18} weight="bold" />
          Save Changes
        </button>
      </div>
    </div>
  );
}
