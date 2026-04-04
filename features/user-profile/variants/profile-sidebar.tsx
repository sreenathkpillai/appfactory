"use client";

import * as React from "react";
import {
  User,
  MapPin,
  Calendar,
  Link as LinkIcon,
  PencilSimple,
  GithubLogo,
  TwitterLogo,
  LinkedinLogo,
  Article,
  UsersThree,
  Star,
  Lightning,
  CheckCircle,
  ArrowRight,
  Clock,
  FolderOpen,
  Gear,
  Bell,
  Shield,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ProfileSidebarProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes fadeInRight{0%{opacity:0;transform:translateX(12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.9)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const PROFILE = {
  name: "Amara Chen",
  role: "Senior Product Designer",
  location: "San Francisco, CA",
  joinDate: "March 2024",
  bio: "Designing systems that bridge the gap between human intent and digital experience.",
  socials: [
    { label: "GitHub", icon: GithubLogo, handle: "@amarachen" },
    { label: "Twitter", icon: TwitterLogo, handle: "@amara_design" },
    { label: "LinkedIn", icon: LinkedinLogo, handle: "amarachen" },
    { label: "Website", icon: LinkIcon, handle: "amarachen.design" },
  ],
  stats: [
    { label: "Posts", value: 248, icon: Article },
    { label: "Followers", value: 3842, icon: UsersThree },
    { label: "Projects", value: 24, icon: FolderOpen },
    { label: "Stars", value: 1207, icon: Star },
  ],
};

const TABS = ["Activity", "Projects", "Settings"] as const;

const TIMELINE = [
  { action: "Deployed v2.4 to production", project: "Design System", time: "2h ago", icon: Lightning, color: "accent" },
  { action: "Completed code review", project: "Auth Module", time: "5h ago", icon: CheckCircle, color: "secondary" },
  { action: "Created new component", project: "UI Library", time: "1d ago", icon: Article, color: "tertiary" },
  { action: "Updated documentation", project: "API Docs", time: "2d ago", icon: Article, color: "accent" },
];

const PROJECTS = [
  { name: "Design System", description: "Component library with 48 primitives", progress: 87, updated: "2 hours ago" },
  { name: "Auth Module", description: "OAuth2 + RBAC integration layer", progress: 64, updated: "5 hours ago" },
  { name: "UI Library", description: "Shared utilities and hooks", progress: 92, updated: "1 day ago" },
  { name: "API Docs", description: "OpenAPI spec and interactive explorer", progress: 45, updated: "2 days ago" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ProfileSidebar({ appName: _appName }: ProfileSidebarProps) {
  const [activeTab, setActiveTab] = React.useState<(typeof TABS)[number]>("Activity");

  return (
    <div
      data-testid="profile-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-6xl flex flex-col lg:flex-row gap-6">
        {/* ---- LEFT SIDEBAR ---- */}
        <aside
          className="w-full lg:w-80 flex-shrink-0 space-y-5"
          style={{ animation: `fadeInLeft 0.6s ${SPRING} both` }}
        >
          {/* Avatar Card */}
          <div className="rounded-2xl bg-primary-100/60 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6 text-center">
            <div
              className="mx-auto w-28 h-28 rounded-2xl bg-gradient-to-br from-secondary-400 to-accent-500 dark:from-secondary-500 dark:to-accent-600 flex items-center justify-center shadow-lg ring-4 ring-primary-50 dark:ring-primary-950"
              style={{ animation: `scaleIn 0.5s ${SPRING} 200ms both` }}
            >
              <User weight="fill" className="w-14 h-14 text-primary-50/90" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-primary-900 dark:text-primary-50 tracking-tight">
              {PROFILE.name}
            </h1>
            <span className="inline-flex items-center mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary-100 dark:bg-secondary-900/50 text-secondary-700 dark:text-secondary-300 border border-secondary-200/60 dark:border-secondary-800/60">
              {PROFILE.role}
            </span>
            <p className="mt-3 text-sm text-primary-600 dark:text-primary-400 leading-relaxed">
              {PROFILE.bio}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-primary-500 dark:text-primary-400">
              <span className="flex items-center gap-1">
                <MapPin weight="fill" className="w-3.5 h-3.5" />
                {PROFILE.location}
              </span>
              <span className="flex items-center gap-1">
                <Calendar weight="fill" className="w-3.5 h-3.5" />
                {PROFILE.joinDate}
              </span>
            </div>
          </div>

          {/* Social Links */}
          <div className="rounded-2xl bg-primary-100/60 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500 mb-3">
              Social
            </h3>
            <div className="space-y-2.5">
              {PROFILE.socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href="#"
                    className="flex items-center gap-2.5 group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary-200/60 dark:bg-primary-800/60 flex items-center justify-center group-hover:bg-accent-100 dark:group-hover:bg-accent-900/40 transition-colors">
                      <Icon weight="regular" className="w-4 h-4 text-primary-500 dark:text-primary-400 group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors" />
                    </div>
                    <span className="text-sm text-primary-600 dark:text-primary-300 group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors">
                      {social.handle}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Stats */}
          <div className="rounded-2xl bg-primary-100/60 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500 mb-3">
              Stats
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {PROFILE.stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="text-center p-2.5 rounded-xl bg-primary-50/80 dark:bg-primary-800/40">
                    <Icon weight="duotone" className="w-5 h-5 mx-auto text-accent-500 dark:text-accent-400 mb-1" />
                    <div className="text-lg font-bold text-primary-900 dark:text-primary-50 tabular-nums">
                      {stat.value.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-primary-400 dark:text-primary-500">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* ---- RIGHT CONTENT ---- */}
        <main
          className="flex-1 min-w-0"
          style={{ animation: `fadeInRight 0.6s ${SPRING} 200ms both` }}
        >
          {/* Tab Bar */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-primary-100/60 dark:bg-primary-900/50 border border-primary-200/60 dark:border-primary-800/60 mb-6">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab
                    ? "bg-accent-500 dark:bg-accent-600 text-primary-50 shadow-sm"
                    : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200 hover:bg-primary-200/40 dark:hover:bg-primary-800/40"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "Activity" && (
            <div className="space-y-1">
              {TIMELINE.map((item, i) => {
                const Icon = item.icon;
                const colorMap: Record<string, string> = {
                  accent: "bg-accent-100 dark:bg-accent-900/40 text-accent-600 dark:text-accent-400",
                  secondary: "bg-secondary-100 dark:bg-secondary-900/40 text-secondary-600 dark:text-secondary-400",
                  tertiary: "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-600 dark:text-tertiary-400",
                };
                return (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-4 rounded-xl hover:bg-primary-100/80 dark:hover:bg-primary-900/60 transition-colors"
                    style={{ animation: `fadeInUp 0.4s ${SPRING} ${i * 80}ms both` }}
                  >
                    <div className="relative flex-shrink-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colorMap[item.color]}`}>
                        <Icon weight="duotone" className="w-4.5 h-4.5" />
                      </div>
                      {i < TIMELINE.length - 1 && (
                        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-px h-6 bg-primary-200 dark:bg-primary-800" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-primary-800 dark:text-primary-200">{item.action}</p>
                      <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5">{item.project}</p>
                    </div>
                    <span className="flex-shrink-0 flex items-center gap-1 text-[11px] text-primary-400 dark:text-primary-500">
                      <Clock weight="regular" className="w-3 h-3" />
                      {item.time}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "Projects" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PROJECTS.map((project, i) => (
                <div
                  key={project.name}
                  className="rounded-xl bg-primary-100/60 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-5 hover:-translate-y-0.5 hover:shadow-md transition-all"
                  style={{ animation: `fadeInUp 0.4s ${SPRING} ${i * 60}ms both` }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="text-sm font-semibold text-primary-900 dark:text-primary-50">{project.name}</h4>
                      <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5">{project.description}</p>
                    </div>
                    <FolderOpen weight="duotone" className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0" />
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-medium text-primary-400 dark:text-primary-500">Progress</span>
                      <span className="text-[11px] font-bold text-primary-600 dark:text-primary-300 tabular-nums">{project.progress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-primary-200 dark:bg-primary-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-accent-500 to-secondary-500 dark:from-accent-400 dark:to-secondary-400 transition-all duration-1000"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-primary-400 dark:text-primary-500 mt-1.5">Updated {project.updated}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Settings" && (
            <div className="space-y-4">
              {([
                [PencilSimple, "Edit Profile", "Update your name, bio, and avatar"],
                [Bell, "Notifications", "Configure email and push notifications"],
                [Shield, "Privacy", "Manage who can see your profile"],
                [Gear, "Preferences", "Theme, language, and display settings"],
              ] as const).map(([Icon, label, desc], i) => (
                <button
                  key={label}
                  className="w-full flex items-center gap-4 p-4 rounded-xl bg-primary-100/60 dark:bg-primary-900/50 border border-primary-200/60 dark:border-primary-800/60 hover:border-accent-300 dark:hover:border-accent-700 transition-colors text-left"
                  style={{ animation: `fadeInUp 0.4s ${SPRING} ${i * 80}ms both` }}
                >
                  <div className="w-10 h-10 rounded-xl bg-secondary-100 dark:bg-secondary-900/40 flex items-center justify-center">
                    <Icon weight="duotone" className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-primary-800 dark:text-primary-200">{label}</p>
                    <p className="text-xs text-primary-500 dark:text-primary-400">{desc}</p>
                  </div>
                  <ArrowRight weight="bold" className="w-4 h-4 text-primary-300 dark:text-primary-600" />
                </button>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
