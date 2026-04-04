"use client";

import * as React from "react";
import {
  RocketLaunch,
  UserCircle,
  SlidersHorizontal,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Camera,
  Bell,
  Moon,
  Globe,
  Sparkle,
  Star,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideInRight{0%{opacity:0;transform:translateX(60px)}100%{opacity:1;transform:translateX(0)}}
@keyframes slideOutLeft{0%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(-60px)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes confettiBurst{0%{opacity:1;transform:translateY(0) rotate(0deg) scale(1)}100%{opacity:0;transform:translateY(-120px) rotate(720deg) scale(0.3)}}
@keyframes pulseGlow{0%,100%{opacity:0.4}50%{opacity:0.8}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.8)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Step definitions                                                   */
/* ------------------------------------------------------------------ */

const STEPS = [
  { label: "Welcome", icon: RocketLaunch },
  { label: "Profile", icon: UserCircle },
  { label: "Preferences", icon: SlidersHorizontal },
  { label: "Complete", icon: CheckCircle },
] as const;

const PREFERENCES = [
  { id: "notifications", label: "Push Notifications", desc: "Get notified about important updates", icon: Bell },
  { id: "dark-mode", label: "Dark Mode", desc: "Use dark theme by default", icon: Moon },
  { id: "timezone", label: "Auto Timezone", desc: "Detect timezone automatically", icon: Globe },
] as const;

const CONFETTI_COLORS = [
  "var(--color-primary-400)",
  "var(--color-secondary-400)",
  "var(--color-tertiary-400)",
  "var(--color-accent-400)",
];

/* ------------------------------------------------------------------ */
/*  Floating Orb                                                       */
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
        opacity: 0.25,
        animation: `float 6s ease-in-out ${delay} infinite, pulseGlow 4s ease-in-out ${delay} infinite`,
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Toggle Card                                                        */
/* ------------------------------------------------------------------ */

function ToggleCard({
  icon: Icon,
  label,
  desc,
  checked,
  onChange,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  desc: string;
  checked: boolean;
  onChange: () => void;
  delay: string;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`w-full text-left rounded-xl border p-4 transition-all duration-300 ${
        checked
          ? "border-tertiary-400 dark:border-tertiary-500 bg-tertiary-50/50 dark:bg-tertiary-900/20"
          : "border-primary-200/60 dark:border-primary-700/60 bg-white/40 dark:bg-primary-900/30"
      } backdrop-blur-sm hover:-translate-y-0.5 hover:shadow-md`}
      style={{ animation: `fadeInUp 0.5s ${SPRING} ${delay} both` }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors duration-300 ${
              checked
                ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-600 dark:text-tertiary-400"
                : "bg-primary-100 dark:bg-primary-800 text-primary-500 dark:text-primary-400"
            }`}
          >
            <Icon weight="duotone" className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-primary-800 dark:text-primary-100">{label}</p>
            <p className="text-xs text-primary-500 dark:text-primary-400">{desc}</p>
          </div>
        </div>
        <div
          className={`w-11 h-6 rounded-full transition-colors duration-300 relative ${
            checked ? "bg-tertiary-500 dark:bg-tertiary-400" : "bg-primary-200 dark:bg-primary-700"
          }`}
        >
          <div
            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
              checked ? "translate-x-[22px]" : "translate-x-0.5"
            }`}
          />
        </div>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Confetti Piece                                                     */
/* ------------------------------------------------------------------ */

function ConfettiPiece({ index }: { index: number }) {
  const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
  const left = 20 + Math.random() * 60;
  const delay = Math.random() * 0.8;
  const rotation = Math.random() * 360;

  return (
    <div
      className="absolute w-2 h-2 rounded-sm"
      style={{
        left: `${left}%`,
        top: "50%",
        backgroundColor: color,
        transform: `rotate(${rotation}deg)`,
        animation: `confettiBurst 1.5s ${SPRING} ${delay}s both`,
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function OnboardingStepper() {
  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState<"forward" | "back">("forward");
  const [animKey, setAnimKey] = React.useState(0);
  const [name, setName] = React.useState("");
  const [role, setRole] = React.useState("");
  const [prefs, setPrefs] = React.useState<Record<string, boolean>>({
    notifications: true,
    "dark-mode": false,
    timezone: true,
  });

  const goNext = () => {
    if (step < STEPS.length - 1) {
      setDirection("forward");
      setAnimKey((k) => k + 1);
      setStep((s) => s + 1);
    }
  };

  const goBack = () => {
    if (step > 0) {
      setDirection("back");
      setAnimKey((k) => k + 1);
      setStep((s) => s - 1);
    }
  };

  const togglePref = (id: string) => setPrefs((p) => ({ ...p, [id]: !p[id] }));

  const slideAnim = direction === "forward" ? "slideInRight" : "slideInRight";

  return (
    <div
      data-testid="onboarding-page"
      className="relative min-h-screen overflow-hidden bg-gradient-to-br from-primary-100 via-secondary-50 to-tertiary-50 dark:from-primary-950 dark:via-secondary-950 dark:to-tertiary-950"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric orbs */}
      <Orb size={300} x="10%" y="20%" color="var(--color-secondary-300)" delay="0s" />
      <Orb size={200} x="70%" y="10%" color="var(--color-tertiary-300)" delay="2s" />
      <Orb size={250} x="60%" y="60%" color="var(--color-primary-300)" delay="4s" />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">
        {/* Step Progress Bar */}
        <div
          className="flex items-center gap-2 mb-10"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const isActive = i === step;
            const isComplete = i < step;
            return (
              <React.Fragment key={s.label}>
                {i > 0 && (
                  <div
                    className={`w-12 h-0.5 rounded-full transition-colors duration-500 ${
                      isComplete ? "bg-tertiary-400 dark:bg-tertiary-500" : "bg-primary-200 dark:bg-primary-700"
                    }`}
                  />
                )}
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                      isActive
                        ? "bg-tertiary-500 dark:bg-tertiary-400 text-white shadow-lg shadow-tertiary-500/30"
                        : isComplete
                        ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-600 dark:text-tertiary-400"
                        : "bg-primary-100 dark:bg-primary-800 text-primary-400 dark:text-primary-500"
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircle weight="fill" className="w-5 h-5" />
                    ) : (
                      <Icon weight={isActive ? "fill" : "regular"} className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-medium transition-colors duration-300 ${
                      isActive
                        ? "text-tertiary-600 dark:text-tertiary-400"
                        : "text-primary-400 dark:text-primary-500"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Step Content */}
        <div
          key={animKey}
          className="w-full max-w-lg"
          style={{ animation: `${slideAnim} 0.5s ${SPRING} both` }}
        >
          <div className="rounded-2xl bg-white/60 dark:bg-primary-900/50 backdrop-blur-xl border border-primary-200/60 dark:border-primary-700/60 p-8 shadow-xl">
            {/* Step 0: Welcome */}
            {step === 0 && (
              <div className="text-center">
                <div
                  className="mx-auto w-20 h-20 rounded-2xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center mb-6"
                  style={{ animation: `scaleIn 0.5s ${SPRING} 0.2s both` }}
                >
                  <Sparkle weight="duotone" className="w-10 h-10 text-tertiary-500 dark:text-tertiary-400" />
                </div>
                <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50 mb-3">
                  Welcome aboard!
                </h1>
                <p className="text-primary-600 dark:text-primary-300 text-sm leading-relaxed mb-8">
                  Let&apos;s get you set up in just a few quick steps. We&apos;ll personalize your
                  experience and have you ready to go in under a minute.
                </p>
                <button
                  onClick={goNext}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-400 dark:hover:bg-tertiary-500 text-white font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-tertiary-500/30"
                >
                  Get Started
                  <ArrowRight weight="bold" className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Step 1: Profile */}
            {step === 1 && (
              <div>
                <h2 className="text-xl font-bold text-primary-900 dark:text-primary-50 mb-1">
                  Set up your profile
                </h2>
                <p className="text-sm text-primary-500 dark:text-primary-400 mb-6">
                  Tell us a bit about yourself.
                </p>
                <div className="flex justify-center mb-6">
                  <div className="relative group cursor-pointer">
                    <div className="w-24 h-24 rounded-full bg-primary-100 dark:bg-primary-800 border-2 border-dashed border-primary-300 dark:border-primary-600 flex items-center justify-center transition-colors duration-300 group-hover:border-tertiary-400 group-hover:bg-tertiary-50 dark:group-hover:bg-tertiary-900/20">
                      <Camera weight="duotone" className="w-8 h-8 text-primary-400 dark:text-primary-500 group-hover:text-tertiary-500 transition-colors duration-300" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-tertiary-500 dark:bg-tertiary-400 flex items-center justify-center shadow-md">
                      <ArrowRight weight="bold" className="w-3.5 h-3.5 text-white rotate-[-90deg]" />
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-primary-600 dark:text-primary-300 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/60 dark:bg-primary-800/60 border border-primary-200/60 dark:border-primary-700/60 text-primary-900 dark:text-primary-50 placeholder:text-primary-400 dark:placeholder:text-primary-500 text-sm outline-none focus:ring-2 focus:ring-tertiary-400/50 transition-all duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-primary-600 dark:text-primary-300 mb-1.5">
                      Role
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Product Manager, Developer"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/60 dark:bg-primary-800/60 border border-primary-200/60 dark:border-primary-700/60 text-primary-900 dark:text-primary-50 placeholder:text-primary-400 dark:placeholder:text-primary-500 text-sm outline-none focus:ring-2 focus:ring-tertiary-400/50 transition-all duration-200"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Preferences */}
            {step === 2 && (
              <div>
                <h2 className="text-xl font-bold text-primary-900 dark:text-primary-50 mb-1">
                  Your preferences
                </h2>
                <p className="text-sm text-primary-500 dark:text-primary-400 mb-6">
                  Customize your experience. You can change these later.
                </p>
                <div className="space-y-3">
                  {PREFERENCES.map((pref, i) => (
                    <ToggleCard
                      key={pref.id}
                      icon={pref.icon}
                      label={pref.label}
                      desc={pref.desc}
                      checked={!!prefs[pref.id]}
                      onChange={() => togglePref(pref.id)}
                      delay={`${i * 100}ms`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Complete */}
            {step === 3 && (
              <div className="text-center relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <ConfettiPiece key={i} index={i} />
                  ))}
                </div>
                <div
                  className="mx-auto w-20 h-20 rounded-full bg-accent-100 dark:bg-accent-900/40 flex items-center justify-center mb-6"
                  style={{ animation: `scaleIn 0.5s ${SPRING} 0.2s both` }}
                >
                  <Star weight="fill" className="w-10 h-10 text-accent-500 dark:text-accent-400" />
                </div>
                <h2 className="text-2xl font-bold text-primary-900 dark:text-primary-50 mb-3">
                  You&apos;re all set!
                </h2>
                <p className="text-primary-600 dark:text-primary-300 text-sm leading-relaxed mb-8">
                  {name ? `Great to have you, ${name}! ` : ""}Your workspace is ready.
                  Let&apos;s dive in and explore what&apos;s possible.
                </p>
                <a
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-400 dark:hover:bg-tertiary-500 text-white font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-tertiary-500/30"
                >
                  Go to Dashboard
                  <ArrowRight weight="bold" className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>

          {/* Navigation */}
          {step > 0 && step < 3 && (
            <div className="flex items-center justify-between mt-6 px-2">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200 transition-colors duration-200"
              >
                <ArrowLeft weight="bold" className="w-4 h-4" />
                Back
              </button>
              <button
                onClick={goNext}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-400 dark:hover:bg-tertiary-500 text-white font-medium text-sm transition-all duration-300 hover:-translate-y-0.5"
              >
                Next
                <ArrowRight weight="bold" className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Step counter */}
        <p
          className="mt-8 text-xs text-primary-400 dark:text-primary-500"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 0.3s both` }}
        >
          Step {step + 1} of {STEPS.length}
        </p>
      </div>
    </div>
  );
}
