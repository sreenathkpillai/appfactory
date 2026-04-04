"use client";

import * as React from "react";
import {
  User,
  MapPin,
  Calendar,
  Link as LinkIcon,
  Article,
  UsersThree,
  Star,
  Heart,
  ChatCircle,
  ArrowUp,
  Lightning,
  Clock,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ProfileMinimalProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.9)}100%{opacity:1;transform:scale(1)}}
@keyframes lineGrow{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const PROFILE = {
  name: "Amara Chen",
  role: "product.designer",
  location: "San Francisco, CA",
  joinDate: "March 2024",
  website: "amarachen.design",
  bio: "Designing systems that bridge the gap between human intent and digital experience. Passionate about accessibility, motion design, and building tools that empower creative teams to do their best work.",
  stats: [
    { label: "Posts", value: 248, icon: Article },
    { label: "Followers", value: "3.8k", icon: UsersThree },
    { label: "Following", value: 512, icon: Star },
    { label: "Likes", value: "12k", icon: Heart },
  ],
};

const ACTIVITY = [
  { action: "Published a new case study", detail: "Redesigning the Checkout Flow", time: "2 hours ago", icon: Article },
  { action: "Commented on a discussion", detail: "Best practices for design tokens", time: "5 hours ago", icon: ChatCircle },
  { action: "Received 12 likes", detail: "On: Motion Design Principles", time: "1 day ago", icon: Heart },
  { action: "Deployed v2.4", detail: "Design System", time: "2 days ago", icon: Lightning },
  { action: "Upvoted a resource", detail: "Advanced Figma Variables Guide", time: "3 days ago", icon: ArrowUp },
  { action: "Published article", detail: "The Future of Design Systems", time: "5 days ago", icon: Article },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ProfileMinimal({ appName: _appName }: ProfileMinimalProps) {
  return (
    <div
      data-testid="profile-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-16 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-xl">
        {/* Avatar */}
        <div
          className="flex justify-center mb-8"
          style={{ animation: `scaleIn 0.6s ${SPRING} both` }}
        >
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-secondary-400 to-accent-500 dark:from-secondary-500 dark:to-accent-600 flex items-center justify-center shadow-xl ring-4 ring-primary-100 dark:ring-primary-900">
            <User weight="fill" className="w-16 h-16 text-primary-50/90" />
          </div>
        </div>

        {/* Name — serif */}
        <div
          className="text-center"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 150ms both` }}
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-primary-900 dark:text-primary-50 tracking-tight font-[Georgia,'Times_New_Roman',serif]">
            {PROFILE.name}
          </h1>

          {/* Role — mono tag */}
          <div className="mt-3 flex justify-center">
            <span className="inline-block px-3 py-1 rounded-md bg-primary-200/60 dark:bg-primary-800/60 text-xs font-mono font-medium text-primary-600 dark:text-primary-400 tracking-wide border border-primary-300/40 dark:border-primary-700/40">
              {PROFILE.role}
            </span>
          </div>

          {/* Meta */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-primary-500 dark:text-primary-400">
            <span className="flex items-center gap-1">
              <MapPin weight="fill" className="w-3.5 h-3.5" />
              {PROFILE.location}
            </span>
            <span className="flex items-center gap-1">
              <Calendar weight="fill" className="w-3.5 h-3.5" />
              {PROFILE.joinDate}
            </span>
            <span className="flex items-center gap-1">
              <LinkIcon weight="bold" className="w-3.5 h-3.5" />
              <a href="#" className="text-accent-600 dark:text-accent-400 hover:underline">{PROFILE.website}</a>
            </span>
          </div>
        </div>

        {/* Bio — quote block */}
        <div
          className="mt-10 relative pl-5"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 300ms both` }}
        >
          <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-full bg-gradient-to-b from-accent-400 to-secondary-400 dark:from-accent-500 dark:to-secondary-500" />
          <p className="text-base leading-relaxed text-primary-700 dark:text-primary-300 italic font-[Georgia,'Times_New_Roman',serif]">
            &ldquo;{PROFILE.bio}&rdquo;
          </p>
        </div>

        {/* Divider */}
        <div
          className="my-10 h-px bg-primary-200 dark:bg-primary-800 origin-left"
          style={{ animation: `lineGrow 0.8s ${SPRING} 450ms both` }}
        />

        {/* Stats — horizontal with dividers */}
        <div
          className="flex items-center justify-center"
          style={{ animation: `fadeIn 0.5s ${SPRING} 550ms both` }}
        >
          {PROFILE.stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <React.Fragment key={stat.label}>
                {i > 0 && (
                  <div className="w-px h-10 bg-primary-200 dark:bg-primary-800 mx-6 sm:mx-8" />
                )}
                <div className="text-center">
                  <Icon weight="duotone" className="w-4 h-4 mx-auto text-accent-500 dark:text-accent-400 mb-1.5" />
                  <div className="text-xl font-bold text-primary-900 dark:text-primary-50 tabular-nums">
                    {typeof stat.value === "number" ? stat.value.toLocaleString() : stat.value}
                  </div>
                  <div className="text-[10px] font-medium uppercase tracking-widest text-primary-400 dark:text-primary-500 mt-0.5">
                    {stat.label}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Divider */}
        <div
          className="my-10 h-px bg-primary-200 dark:bg-primary-800 origin-right"
          style={{ animation: `lineGrow 0.8s ${SPRING} 650ms both` }}
        />

        {/* Activity Feed — simple list */}
        <div style={{ animation: `fadeInUp 0.5s ${SPRING} 700ms both` }}>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-primary-400 dark:text-primary-500 mb-6 text-center">
            Recent Activity
          </h2>

          <div className="space-y-5">
            {ACTIVITY.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="flex items-start gap-3 group"
                  style={{ animation: `fadeInUp 0.4s ${SPRING} ${750 + i * 70}ms both` }}
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center group-hover:bg-accent-100 dark:group-hover:bg-accent-900/40 transition-colors">
                    <Icon weight="regular" className="w-4 h-4 text-primary-400 dark:text-primary-500 group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm text-primary-800 dark:text-primary-200">
                      <span className="font-medium">{item.action}</span>
                      <span className="text-primary-400 dark:text-primary-500"> &mdash; </span>
                      <span className="text-primary-500 dark:text-primary-400">{item.detail}</span>
                    </p>
                  </div>
                  <span className="flex-shrink-0 flex items-center gap-1 text-[11px] text-primary-400 dark:text-primary-500 pt-1">
                    <Clock weight="regular" className="w-3 h-3" />
                    {item.time}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
