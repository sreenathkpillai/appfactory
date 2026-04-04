"use client";

import * as React from "react";
import {
  ArrowRight,
  ArrowLeft,
  RocketLaunch,
  Lightning,
  ShieldCheck,
  UserCirclePlus,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes pulseGlow{0%,100%{opacity:0.3}50%{opacity:0.7}}
@keyframes rotateIn{0%{transform:rotate(-180deg) scale(0)}100%{transform:rotate(0deg) scale(1)}}
@keyframes drawCircle{0%{stroke-dashoffset:314}100%{stroke-dashoffset:0}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.85)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Slide data                                                         */
/* ------------------------------------------------------------------ */

interface Slide {
  heading: string;
  description: string;
  illustration: "launch" | "speed" | "security" | "setup";
}

const SLIDES: Slide[] = [
  {
    heading: "Welcome to your new workspace",
    description:
      "A powerful platform designed to streamline your workflow, boost collaboration, and help your team ship faster than ever.",
    illustration: "launch",
  },
  {
    heading: "Built for speed",
    description:
      "Lightning-fast performance with real-time sync across all your devices. Work seamlessly whether you're at your desk or on the go.",
    illustration: "speed",
  },
  {
    heading: "Enterprise-grade security",
    description:
      "Your data is protected with end-to-end encryption, SOC 2 compliance, and granular role-based access controls.",
    illustration: "security",
  },
  {
    heading: "Let's get you started",
    description:
      "Tell us a bit about yourself so we can personalize your experience.",
    illustration: "setup",
  },
];

/* ------------------------------------------------------------------ */
/*  Geometric SVG illustrations                                        */
/* ------------------------------------------------------------------ */

function Illustration({ type, isActive }: { type: Slide["illustration"]; isActive: boolean }) {
  const baseDelay = isActive ? "0.3s" : "0s";

  const shapes: Record<string, React.ReactNode> = {
    launch: (
      <svg viewBox="0 0 200 200" className="w-48 h-48">
        <circle
          cx="100" cy="100" r="50"
          fill="none"
          className="stroke-tertiary-400 dark:stroke-tertiary-500"
          strokeWidth="2"
          strokeDasharray="314"
          style={{ animation: isActive ? `drawCircle 1.2s ${SPRING} ${baseDelay} both` : "none" }}
        />
        <polygon
          points="85,75 125,100 85,125"
          className="fill-tertiary-400 dark:fill-tertiary-500"
          style={{ animation: isActive ? `rotateIn 0.8s ${SPRING} 0.5s both` : "none", transformOrigin: "center" }}
        />
        <circle cx="40" cy="50" r="8" className="fill-secondary-300 dark:fill-secondary-600" opacity="0.6" />
        <circle cx="160" cy="45" r="5" className="fill-primary-300 dark:fill-primary-600" opacity="0.5" />
        <rect x="150" y="140" width="12" height="12" rx="2" className="fill-secondary-200 dark:fill-secondary-700" opacity="0.5" transform="rotate(30 156 146)" />
        <circle cx="50" cy="155" r="6" className="fill-tertiary-200 dark:fill-tertiary-700" opacity="0.4" />
      </svg>
    ),
    speed: (
      <svg viewBox="0 0 200 200" className="w-48 h-48">
        <path
          d="M60,140 Q100,40 140,140"
          fill="none"
          className="stroke-secondary-400 dark:stroke-secondary-500"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="200"
          style={{ animation: isActive ? `drawCircle 1s ${SPRING} ${baseDelay} both` : "none" }}
        />
        <line x1="70" y1="100" x2="130" y2="100" className="stroke-tertiary-300 dark:stroke-tertiary-600" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />
        <line x1="60" y1="120" x2="140" y2="120" className="stroke-tertiary-300 dark:stroke-tertiary-600" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.3" />
        <polygon
          points="95,65 105,65 100,50"
          className="fill-tertiary-500 dark:fill-tertiary-400"
          style={{ animation: isActive ? `scaleIn 0.5s ${SPRING} 0.6s both` : "none", transformOrigin: "center" }}
        />
        <circle cx="45" cy="70" r="6" className="fill-primary-300 dark:fill-primary-600" opacity="0.5" />
        <rect x="148" y="65" width="10" height="10" rx="2" className="fill-secondary-200 dark:fill-secondary-700" opacity="0.4" />
      </svg>
    ),
    security: (
      <svg viewBox="0 0 200 200" className="w-48 h-48">
        <path
          d="M100,40 L140,60 L140,110 Q140,150 100,170 Q60,150 60,110 L60,60 Z"
          fill="none"
          className="stroke-secondary-400 dark:stroke-secondary-500"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeDasharray="400"
          style={{ animation: isActive ? `drawCircle 1.2s ${SPRING} ${baseDelay} both` : "none" }}
        />
        <polyline
          points="82,105 95,118 120,90"
          fill="none"
          className="stroke-tertiary-500 dark:stroke-tertiary-400"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="60"
          style={{ animation: isActive ? `drawCircle 0.8s ${SPRING} 0.8s both` : "none" }}
        />
        <circle cx="42" cy="55" r="5" className="fill-tertiary-200 dark:fill-tertiary-700" opacity="0.5" />
        <circle cx="158" cy="80" r="7" className="fill-primary-300 dark:fill-primary-600" opacity="0.4" />
      </svg>
    ),
    setup: (
      <svg viewBox="0 0 200 200" className="w-48 h-48">
        <circle
          cx="100" cy="80" r="30"
          fill="none"
          className="stroke-tertiary-400 dark:stroke-tertiary-500"
          strokeWidth="2"
          strokeDasharray="188"
          style={{ animation: isActive ? `drawCircle 1s ${SPRING} ${baseDelay} both` : "none" }}
        />
        <circle
          cx="100" cy="72" r="12"
          className="fill-secondary-200 dark:fill-secondary-700"
          style={{ animation: isActive ? `scaleIn 0.5s ${SPRING} 0.5s both` : "none", transformOrigin: "center" }}
        />
        <path
          d="M78,95 Q100,115 122,95"
          fill="none"
          className="stroke-secondary-300 dark:stroke-secondary-600"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ animation: isActive ? `scaleIn 0.5s ${SPRING} 0.7s both` : "none", transformOrigin: "center" }}
        />
        <rect x="70" y="130" width="60" height="8" rx="4" className="fill-primary-200 dark:fill-primary-700" opacity="0.6" />
        <rect x="80" y="145" width="40" height="8" rx="4" className="fill-primary-200 dark:fill-primary-700" opacity="0.4" />
        <rect x="85" y="160" width="30" height="8" rx="4" className="fill-tertiary-200 dark:fill-tertiary-700" opacity="0.5" />
      </svg>
    ),
  };

  return (
    <div
      className="flex items-center justify-center"
      style={{ animation: isActive ? `float 5s ease-in-out infinite` : "none" }}
    >
      {shapes[type]}
    </div>
  );
}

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
        opacity: 0.2,
        animation: `float 7s ease-in-out ${delay} infinite, pulseGlow 5s ease-in-out ${delay} infinite`,
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function OnboardingCarousel() {
  const [current, setCurrent] = React.useState(0);
  const [animKey, setAnimKey] = React.useState(0);
  const [name, setName] = React.useState("");
  const [role, setRole] = React.useState("");
  const touchStart = React.useRef<number | null>(null);

  const goTo = (index: number) => {
    if (index >= 0 && index < SLIDES.length) {
      setCurrent(index);
      setAnimKey((k) => k + 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      goTo(diff > 0 ? current + 1 : current - 1);
    }
    touchStart.current = null;
  };

  const slide = SLIDES[current];
  const isLastSlide = current === SLIDES.length - 1;
  const iconMap: Record<string, React.ElementType> = {
    launch: RocketLaunch,
    speed: Lightning,
    security: ShieldCheck,
    setup: UserCirclePlus,
  };
  const SlideIcon = iconMap[slide.illustration];

  return (
    <div
      data-testid="onboarding-page"
      className="relative min-h-screen overflow-hidden bg-gradient-to-br from-primary-50 via-secondary-50 to-tertiary-50 dark:from-primary-950 dark:via-secondary-950 dark:to-tertiary-950"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric orbs */}
      <Orb size={350} x="5%" y="15%" color="var(--color-primary-300)" delay="0s" />
      <Orb size={250} x="65%" y="5%" color="var(--color-secondary-300)" delay="1.5s" />
      <Orb size={200} x="75%" y="65%" color="var(--color-tertiary-300)" delay="3s" />

      {/* Arrow navigation */}
      {current > 0 && (
        <button
          onClick={() => goTo(current - 1)}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/40 dark:bg-primary-800/40 backdrop-blur-sm border border-primary-200/40 dark:border-primary-700/40 flex items-center justify-center text-primary-600 dark:text-primary-300 hover:bg-white/60 dark:hover:bg-primary-800/60 transition-all duration-300 hover:scale-105"
          aria-label="Previous slide"
        >
          <ArrowLeft weight="bold" className="w-5 h-5" />
        </button>
      )}
      {current < SLIDES.length - 1 && (
        <button
          onClick={() => goTo(current + 1)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/40 dark:bg-primary-800/40 backdrop-blur-sm border border-primary-200/40 dark:border-primary-700/40 flex items-center justify-center text-primary-600 dark:text-primary-300 hover:bg-white/60 dark:hover:bg-primary-800/60 transition-all duration-300 hover:scale-105"
          aria-label="Next slide"
        >
          <ArrowRight weight="bold" className="w-5 h-5" />
        </button>
      )}

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">
        <div
          key={animKey}
          className="w-full max-w-xl flex flex-col items-center text-center"
          style={{ animation: `scaleIn 0.5s ${SPRING} both` }}
        >
          {/* Icon badge */}
          <div
            className="w-14 h-14 rounded-2xl bg-tertiary-100/80 dark:bg-tertiary-900/40 backdrop-blur-sm flex items-center justify-center mb-6"
            style={{ animation: `fadeInUp 0.4s ${SPRING} 0.1s both` }}
          >
            <SlideIcon weight="duotone" className="w-7 h-7 text-tertiary-500 dark:text-tertiary-400" />
          </div>

          {/* Illustration */}
          <div
            className="mb-8"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 0.15s both` }}
          >
            <Illustration type={slide.illustration} isActive />
          </div>

          {/* Text content */}
          <h1
            className="text-2xl sm:text-3xl font-bold text-primary-900 dark:text-primary-50 mb-4 leading-tight"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 0.25s both` }}
          >
            {slide.heading}
          </h1>
          <p
            className="text-primary-600 dark:text-primary-300 text-sm sm:text-base leading-relaxed max-w-md mb-8"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 0.35s both` }}
          >
            {slide.description}
          </p>

          {/* Setup form on last slide */}
          {isLastSlide && (
            <div
              className="w-full max-w-sm space-y-4 mb-8"
              style={{ animation: `fadeInUp 0.5s ${SPRING} 0.45s both` }}
            >
              <div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-primary-800/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-700/60 text-primary-900 dark:text-primary-50 placeholder:text-primary-400 dark:placeholder:text-primary-500 text-sm outline-none focus:ring-2 focus:ring-tertiary-400/50 transition-all duration-200"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Your role (e.g. Designer, Engineer)"
                  className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-primary-800/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-700/60 text-primary-900 dark:text-primary-50 placeholder:text-primary-400 dark:placeholder:text-primary-500 text-sm outline-none focus:ring-2 focus:ring-tertiary-400/50 transition-all duration-200"
                />
              </div>
            </div>
          )}

          {/* CTA for last slide */}
          {isLastSlide && (
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-400 dark:hover:bg-tertiary-500 text-white font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-tertiary-500/30"
              style={{ animation: `fadeInUp 0.5s ${SPRING} 0.55s both` }}
            >
              Finish Setup
              <ArrowRight weight="bold" className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Dot navigation */}
        <div className="flex items-center gap-2.5 mt-10">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`rounded-full transition-all duration-500 ${
                i === current
                  ? "w-8 h-3 bg-tertiary-500 dark:bg-tertiary-400"
                  : "w-3 h-3 bg-primary-300 dark:bg-primary-600 hover:bg-primary-400 dark:hover:bg-primary-500"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
