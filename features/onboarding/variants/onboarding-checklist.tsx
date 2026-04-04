"use client";

import * as React from "react";
import {
  UserCircle,
  UsersThree,
  FolderPlus,
  Compass,
  CheckCircle,
  Circle,
  CaretDown,
  CaretUp,
  X,
  Sparkle,
  Trophy,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes slideUp{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.9)}100%{opacity:1;transform:scale(1)}}
@keyframes checkPop{0%{transform:scale(0)}50%{transform:scale(1.2)}100%{transform:scale(1)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes pulseGlow{0%,100%{opacity:0.3}50%{opacity:0.6}}
@keyframes confettiBurst{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-80px) scale(0.3)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Checklist items                                                    */
/* ------------------------------------------------------------------ */

interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
}

const ITEMS: ChecklistItem[] = [
  {
    id: "profile",
    label: "Complete your profile",
    description: "Add your name, avatar, and role to personalize your account.",
    icon: UserCircle,
  },
  {
    id: "invite",
    label: "Invite team members",
    description: "Bring your team on board to start collaborating together.",
    icon: UsersThree,
  },
  {
    id: "project",
    label: "Create first project",
    description: "Set up your first project and start organizing your work.",
    icon: FolderPlus,
  },
  {
    id: "explore",
    label: "Explore dashboard",
    description: "Take a tour of your dashboard and discover key features.",
    icon: Compass,
  },
];

const CONFETTI_COLORS = [
  "var(--color-tertiary-400)",
  "var(--color-secondary-400)",
  "var(--color-accent-400)",
  "var(--color-primary-400)",
];

/* ------------------------------------------------------------------ */
/*  Floating Orb (background)                                          */
/* ------------------------------------------------------------------ */

function Orb({ size, x, y, color, delay }: { size: number; x: string; y: string; color: string; delay: string }) {
  return (
    <div
      className="absolute rounded-full blur-3xl pointer-events-none"
      style={{
        width: size,
        height: size,
        left: x,
        top: y,
        background: color,
        opacity: 0.2,
        animation: `float 6s ease-in-out ${delay} infinite, pulseGlow 4s ease-in-out ${delay} infinite`,
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Mini confetti on all-complete                                      */
/* ------------------------------------------------------------------ */

function MiniConfetti() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full"
          style={{
            left: `${15 + Math.random() * 70}%`,
            top: "40%",
            backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            animation: `confettiBurst 1.2s ${SPRING} ${Math.random() * 0.5}s both`,
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function OnboardingChecklist() {
  const [completed, setCompleted] = React.useState<Set<string>>(new Set());
  const [expanded, setExpanded] = React.useState(true);
  const [dismissed, setDismissed] = React.useState(false);
  const [justCompleted, setJustCompleted] = React.useState<string | null>(null);

  const completedCount = completed.size;
  const totalCount = ITEMS.length;
  const allDone = completedCount === totalCount;
  const progressPercent = (completedCount / totalCount) * 100;

  const toggleItem = (id: string) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setJustCompleted(null);
      } else {
        next.add(id);
        setJustCompleted(id);
      }
      return next;
    });
  };

  if (dismissed) return null;

  return (
    <div
      data-testid="onboarding-page"
      className="relative min-h-screen overflow-hidden bg-gradient-to-br from-primary-50 via-secondary-50 to-tertiary-50 dark:from-primary-950 dark:via-secondary-950 dark:to-tertiary-950"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Background orbs */}
      <Orb size={300} x="10%" y="30%" color="var(--color-secondary-300)" delay="0s" />
      <Orb size={220} x="65%" y="10%" color="var(--color-tertiary-300)" delay="2s" />
      <Orb size={180} x="80%" y="70%" color="var(--color-primary-300)" delay="3.5s" />

      {/* Page content placeholder */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
        <div
          className="text-center"
          style={{ animation: `fadeIn 0.6s ${SPRING} both` }}
        >
          <div className="w-16 h-16 rounded-2xl bg-secondary-100/80 dark:bg-secondary-900/40 backdrop-blur-sm flex items-center justify-center mx-auto mb-5">
            <Sparkle weight="duotone" className="w-8 h-8 text-secondary-500 dark:text-secondary-400" />
          </div>
          <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50 mb-2">
            Welcome to your workspace
          </h1>
          <p className="text-sm text-primary-500 dark:text-primary-400 max-w-md mx-auto">
            Complete the setup checklist in the bottom-right corner to get the most out of your new workspace.
          </p>
        </div>
      </div>

      {/* Floating checklist card */}
      <div
        className="fixed bottom-6 right-6 z-50 w-80"
        style={{ animation: `slideUp 0.6s ${SPRING} 0.3s both` }}
      >
        <div className="rounded-2xl bg-white/70 dark:bg-primary-900/60 backdrop-blur-xl border border-primary-200/60 dark:border-primary-700/60 shadow-2xl shadow-primary-900/10 dark:shadow-primary-950/30 overflow-hidden">
          {/* Header */}
          <div className="px-5 pt-4 pb-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                {allDone ? (
                  <Trophy weight="fill" className="w-5 h-5 text-accent-500 dark:text-accent-400" />
                ) : (
                  <Sparkle weight="duotone" className="w-5 h-5 text-tertiary-500 dark:text-tertiary-400" />
                )}
                <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-50">
                  {allDone ? "All done!" : "Getting started"}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setExpanded((e) => !e)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors duration-200"
                  aria-label={expanded ? "Collapse checklist" : "Expand checklist"}
                >
                  {expanded ? (
                    <CaretDown weight="bold" className="w-3.5 h-3.5" />
                  ) : (
                    <CaretUp weight="bold" className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  onClick={() => setDismissed(true)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors duration-200"
                  aria-label="Dismiss checklist"
                >
                  <X weight="bold" className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-primary-100 dark:bg-primary-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-tertiary-400 to-accent-400 dark:from-tertiary-500 dark:to-accent-500"
                  style={{
                    width: `${progressPercent}%`,
                    transitionTimingFunction: SPRING,
                  }}
                />
              </div>
              <span className="text-xs font-medium text-primary-500 dark:text-primary-400 tabular-nums whitespace-nowrap">
                {completedCount} of {totalCount}
              </span>
            </div>
          </div>

          {/* Checklist items */}
          {expanded && (
            <div className="relative px-3 pb-3">
              {allDone && <MiniConfetti />}
              <div className="space-y-1">
                {ITEMS.map((item, i) => {
                  const isChecked = completed.has(item.id);
                  const Icon = item.icon;
                  const wasJustCompleted = justCompleted === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleItem(item.id)}
                      className={`w-full text-left rounded-xl px-3 py-3 transition-all duration-300 group ${
                        isChecked
                          ? "bg-accent-50/50 dark:bg-accent-900/10"
                          : "hover:bg-primary-50/80 dark:hover:bg-primary-800/40"
                      }`}
                      style={{ animation: `slideUp 0.4s ${SPRING} ${0.4 + i * 0.08}s both` }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {isChecked ? (
                            <CheckCircle
                              weight="fill"
                              className="w-5 h-5 text-accent-500 dark:text-accent-400"
                              style={{
                                animation: wasJustCompleted ? `checkPop 0.4s ${SPRING} both` : "none",
                              }}
                            />
                          ) : (
                            <Circle
                              weight="regular"
                              className="w-5 h-5 text-primary-300 dark:text-primary-600 group-hover:text-primary-400 dark:group-hover:text-primary-500 transition-colors duration-200"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <Icon
                              weight={isChecked ? "fill" : "duotone"}
                              className={`w-4 h-4 flex-shrink-0 transition-colors duration-300 ${
                                isChecked
                                  ? "text-accent-400 dark:text-accent-500"
                                  : "text-primary-400 dark:text-primary-500"
                              }`}
                            />
                            <p
                              className={`text-sm font-medium transition-all duration-300 ${
                                isChecked
                                  ? "line-through text-primary-400 dark:text-primary-500"
                                  : "text-primary-800 dark:text-primary-100"
                              }`}
                            >
                              {item.label}
                            </p>
                          </div>
                          <p
                            className={`text-xs mt-0.5 ml-6 transition-colors duration-300 ${
                              isChecked
                                ? "text-primary-300 dark:text-primary-600"
                                : "text-primary-500 dark:text-primary-400"
                            }`}
                          >
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Skip option */}
              {!allDone && (
                <div className="mt-2 px-1">
                  <button
                    onClick={() => setDismissed(true)}
                    className="text-xs font-medium text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-300 transition-colors duration-200"
                  >
                    Skip for now
                  </button>
                </div>
              )}

              {/* All complete message */}
              {allDone && (
                <div
                  className="mt-3 px-1"
                  style={{ animation: `scaleIn 0.5s ${SPRING} 0.2s both` }}
                >
                  <a
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-tertiary-600 dark:text-tertiary-400 hover:text-tertiary-700 dark:hover:text-tertiary-300 transition-colors duration-200"
                  >
                    Continue to dashboard
                    <span className="text-[10px]">&rarr;</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
