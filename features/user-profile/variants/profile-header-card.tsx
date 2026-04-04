"use client";

import * as React from "react";
import {
  User,
  MapPin,
  Calendar,
  Link as LinkIcon,
  PencilSimple,
  Camera,
  Heart,
  ChatCircle,
  ArrowUp,
  Article,
  UsersThree,
  Star,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ProfileHeaderCardProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes countUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.85)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const PROFILE = {
  name: "Amara Chen",
  role: "Senior Product Designer",
  location: "San Francisco, CA",
  joinDate: "March 2024",
  bio: "Designing systems that bridge the gap between human intent and digital experience. Passionate about accessibility, motion design, and building tools that empower creative teams.",
  website: "amarachen.design",
  stats: [
    { label: "Posts", value: 248, icon: Article },
    { label: "Followers", value: 3842, icon: UsersThree },
    { label: "Following", value: 512, icon: Star },
  ],
};

const TABS = ["Activity", "Posts", "Likes"] as const;

const ACTIVITY = [
  { action: "Published a new case study", detail: "Redesigning the Checkout Flow", time: "2 hours ago", icon: Article },
  { action: "Commented on a discussion", detail: "Best practices for design tokens", time: "5 hours ago", icon: ChatCircle },
  { action: "Received 12 likes", detail: "On: Motion Design Principles", time: "1 day ago", icon: Heart },
  { action: "Followed a new creator", detail: "David Okafor", time: "2 days ago", icon: UsersThree },
  { action: "Upvoted a resource", detail: "Advanced Figma Variables Guide", time: "3 days ago", icon: ArrowUp },
];

/* ------------------------------------------------------------------ */
/*  Animated Counter                                                   */
/* ------------------------------------------------------------------ */

function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    const duration = 1200;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }, [value]);

  return <span className="tabular-nums">{display.toLocaleString()}</span>;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ProfileHeaderCard({ appName: _appName }: ProfileHeaderCardProps) {
  const [activeTab, setActiveTab] = React.useState<(typeof TABS)[number]>("Activity");
  const [isEditing, setIsEditing] = React.useState(false);
  const [bio, setBio] = React.useState(PROFILE.bio);

  return (
    <div
      data-testid="profile-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 pb-12"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Cover Gradient */}
      <div
        className="relative h-52 sm:h-64 bg-gradient-to-br from-secondary-500 via-primary-600 to-accent-600 dark:from-secondary-700 dark:via-primary-800 dark:to-accent-800 overflow-hidden"
        style={{ animation: `fadeInUp 0.6s ${SPRING} both` }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-accent-400)/0.3,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,var(--color-secondary-400)/0.2,transparent_60%)]" />
        <button className="absolute bottom-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-950/30 backdrop-blur-sm text-xs font-medium text-primary-50 hover:bg-primary-950/50 transition-colors">
          <Camera weight="bold" className="w-3.5 h-3.5" />
          Edit Cover
        </button>
      </div>

      {/* Profile Header */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Avatar */}
        <div
          className="relative -mt-16 sm:-mt-20 mb-4 flex items-end justify-between"
          style={{ animation: `scaleIn 0.5s ${SPRING} 200ms both` }}
        >
          <div className="relative">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-gradient-to-br from-tertiary-400 to-accent-500 dark:from-tertiary-500 dark:to-accent-600 ring-4 ring-primary-50 dark:ring-primary-950 flex items-center justify-center shadow-xl">
              <User weight="fill" className="w-14 h-14 sm:w-18 sm:h-18 text-primary-50/90" />
            </div>
            <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-lg bg-accent-500 dark:bg-accent-600 flex items-center justify-center text-primary-50 shadow-md hover:bg-accent-600 dark:hover:bg-accent-500 transition-colors">
              <Camera weight="bold" className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-tertiary-500 dark:bg-tertiary-600 text-primary-50 text-sm font-medium hover:bg-tertiary-600 dark:hover:bg-tertiary-500 transition-colors shadow-sm"
          >
            <PencilSimple weight="bold" className="w-4 h-4" />
            {isEditing ? "Save" : "Edit Profile"}
          </button>
        </div>

        {/* Name & Info */}
        <div style={{ animation: `fadeInUp 0.5s ${SPRING} 300ms both` }}>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary-900 dark:text-primary-50 tracking-tight">
            {PROFILE.name}
          </h1>
          <p className="mt-1 text-sm font-medium text-secondary-600 dark:text-secondary-400">
            {PROFILE.role}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-primary-500 dark:text-primary-400">
            <span className="flex items-center gap-1">
              <MapPin weight="fill" className="w-3.5 h-3.5" />
              {PROFILE.location}
            </span>
            <span className="flex items-center gap-1">
              <Calendar weight="fill" className="w-3.5 h-3.5" />
              Joined {PROFILE.joinDate}
            </span>
            <span className="flex items-center gap-1">
              <LinkIcon weight="bold" className="w-3.5 h-3.5" />
              <a href="#" className="text-accent-600 dark:text-accent-400 hover:underline">{PROFILE.website}</a>
            </span>
          </div>
        </div>

        {/* Bio */}
        <div
          className="mt-4"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 400ms both` }}
        >
          {isEditing ? (
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-primary-300 dark:border-primary-700 bg-primary-100/50 dark:bg-primary-900/50 px-4 py-3 text-sm text-primary-800 dark:text-primary-200 focus:outline-none focus:ring-2 focus:ring-accent-500/40 resize-none"
            />
          ) : (
            <p className="text-sm leading-relaxed text-primary-700 dark:text-primary-300 max-w-2xl">
              {bio}
            </p>
          )}
        </div>

        {/* Stats */}
        <div
          className="mt-6 flex gap-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 500ms both` }}
        >
          {PROFILE.stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-secondary-100 dark:bg-secondary-900/40 flex items-center justify-center">
                  <Icon weight="duotone" className="w-4.5 h-4.5 text-secondary-600 dark:text-secondary-400" />
                </div>
                <div>
                  <div
                    className="text-lg font-bold text-primary-900 dark:text-primary-50"
                    style={{ animation: `countUp 0.8s ${SPRING} ${600 + i * 100}ms both` }}
                  >
                    <AnimatedCounter value={stat.value} />
                  </div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-primary-400 dark:text-primary-500">
                    {stat.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div
          className="mt-8 border-b border-primary-200 dark:border-primary-800"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 600ms both` }}
        >
          <div className="flex gap-6">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative pb-3 text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? "text-accent-600 dark:text-accent-400"
                    : "text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-300"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-accent-500 dark:bg-accent-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="mt-6 space-y-4">
          {ACTIVITY.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className="flex items-start gap-3 p-4 rounded-xl bg-primary-100/50 dark:bg-primary-900/40 border border-primary-200/60 dark:border-primary-800/60 hover:border-accent-300 dark:hover:border-accent-700 transition-colors"
                style={{ animation: `fadeInUp 0.4s ${SPRING} ${700 + i * 80}ms both` }}
              >
                <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-accent-100 dark:bg-accent-900/40 flex items-center justify-center">
                  <Icon weight="duotone" className="w-4.5 h-4.5 text-accent-600 dark:text-accent-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-primary-800 dark:text-primary-200">{item.action}</p>
                  <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5">{item.detail}</p>
                </div>
                <span className="flex-shrink-0 text-[11px] text-primary-400 dark:text-primary-500 whitespace-nowrap">
                  {item.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
