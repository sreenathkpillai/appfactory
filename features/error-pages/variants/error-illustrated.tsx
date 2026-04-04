"use client";

import * as React from "react";
import { House, ArrowLeft } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ErrorPageProps {
  code?: number;
  title?: string;
  description?: string;
}

/* ------------------------------------------------------------------ */
/*  Keyframes                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}25%{transform:translateY(-12px) rotate(2deg)}50%{transform:translateY(-6px) rotate(-1deg)}75%{transform:translateY(-14px) rotate(1.5deg)}100%{transform:translateY(0) rotate(0deg)}}
@keyframes drift-slow{0%,100%{transform:translate(0,0)}50%{transform:translate(20px,-15px)}}
@keyframes twinkle{0%,100%{opacity:0.2;transform:scale(0.8)}50%{opacity:1;transform:scale(1.2)}}
@keyframes fade-up{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}
@keyframes orbit{0%{transform:rotate(0deg) translateX(8px) rotate(0deg)}100%{transform:rotate(360deg) translateX(8px) rotate(-360deg)}}
`;

/* ------------------------------------------------------------------ */
/*  Astronaut SVG                                                      */
/* ------------------------------------------------------------------ */

function AstronautSvg() {
  return (
    <svg
      viewBox="0 0 200 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-48 h-52 sm:w-56 sm:h-60 md:w-64 md:h-72"
      aria-hidden="true"
      style={{ animation: "float 6s ease-in-out infinite" }}
    >
      {/* Backpack */}
      <rect x="62" y="82" width="30" height="50" rx="6"
        className="fill-secondary-400 dark:fill-secondary-600" />
      <rect x="66" y="90" width="8" height="6" rx="2"
        className="fill-secondary-300 dark:fill-secondary-500" />
      <rect x="66" y="100" width="8" height="6" rx="2"
        className="fill-secondary-300 dark:fill-secondary-500" />

      {/* Body */}
      <rect x="78" y="88" width="50" height="56" rx="14"
        className="fill-primary-100 dark:fill-primary-200 stroke-primary-300 dark:stroke-primary-400"
        strokeWidth="2" />
      {/* Chest panel */}
      <rect x="90" y="98" width="26" height="18" rx="4"
        className="fill-tertiary-400 dark:fill-tertiary-500" opacity="0.6" />
      <circle cx="97" cy="107" r="3"
        className="fill-tertiary-300 dark:fill-tertiary-400" />
      <circle cx="109" cy="107" r="3"
        className="fill-secondary-400 dark:fill-secondary-500" />

      {/* Helmet */}
      <circle cx="103" cy="68" r="32"
        className="fill-primary-100 dark:fill-primary-200 stroke-primary-300 dark:stroke-primary-400"
        strokeWidth="2" />
      {/* Visor */}
      <ellipse cx="103" cy="66" rx="22" ry="20"
        className="fill-tertiary-600 dark:fill-tertiary-700" />
      {/* Visor reflection */}
      <ellipse cx="94" cy="58" rx="8" ry="6"
        className="fill-tertiary-400 dark:fill-tertiary-500" opacity="0.4" />
      {/* Antenna */}
      <line x1="103" y1="36" x2="103" y2="26"
        className="stroke-primary-400 dark:stroke-primary-500" strokeWidth="2" />
      <circle cx="103" cy="23" r="4"
        className="fill-tertiary-400 dark:fill-tertiary-500">
        <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* Left arm (waving) */}
      <path d="M78 100 Q58 85 50 65"
        className="stroke-primary-200 dark:stroke-primary-300" strokeWidth="10" strokeLinecap="round" fill="none" />
      <circle cx="48" cy="62" r="8"
        className="fill-primary-100 dark:fill-primary-200 stroke-primary-300 dark:stroke-primary-400"
        strokeWidth="2" />

      {/* Right arm */}
      <path d="M128 100 Q148 108 155 130"
        className="stroke-primary-200 dark:stroke-primary-300" strokeWidth="10" strokeLinecap="round" fill="none" />
      <circle cx="157" cy="133" r="8"
        className="fill-primary-100 dark:fill-primary-200 stroke-primary-300 dark:stroke-primary-400"
        strokeWidth="2" />

      {/* Left leg */}
      <path d="M90 144 Q82 170 70 190"
        className="stroke-primary-200 dark:stroke-primary-300" strokeWidth="10" strokeLinecap="round" fill="none" />
      <ellipse cx="67" cy="194" rx="10" ry="7"
        className="fill-primary-100 dark:fill-primary-200 stroke-primary-300 dark:stroke-primary-400"
        strokeWidth="2" />

      {/* Right leg */}
      <path d="M116 144 Q124 168 135 185"
        className="stroke-primary-200 dark:stroke-primary-300" strokeWidth="10" strokeLinecap="round" fill="none" />
      <ellipse cx="138" cy="189" rx="10" ry="7"
        className="fill-primary-100 dark:fill-primary-200 stroke-primary-300 dark:stroke-primary-400"
        strokeWidth="2" />

      {/* Tether */}
      <path d="M92 130 Q60 160 40 200"
        className="stroke-primary-400/40 dark:stroke-primary-500/40" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Star field                                                         */
/* ------------------------------------------------------------------ */

function StarField() {
  const stars = React.useMemo(() => {
    const s: { x: number; y: number; size: number; delay: number; duration: number }[] = [];
    for (let i = 0; i < 40; i++) {
      s.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 1.5 + Math.random() * 2.5,
        delay: Math.random() * 4,
        duration: 2 + Math.random() * 3,
      });
    }
    return s;
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Nebula blobs */}
      <div
        className="absolute top-[10%] left-[20%] w-[45vw] h-[45vw] rounded-full bg-tertiary-500/8 dark:bg-tertiary-400/6 blur-[100px]"
        style={{ animation: "drift-slow 20s ease-in-out infinite" }}
      />
      <div
        className="absolute bottom-[5%] right-[15%] w-[35vw] h-[35vw] rounded-full bg-secondary-500/8 dark:bg-secondary-400/6 blur-[90px]"
        style={{ animation: "drift-slow 25s ease-in-out infinite reverse" }}
      />
      {/* Stars */}
      {stars.map((star, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-primary-300 dark:bg-primary-400"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            animation: `twinkle ${star.duration}s ease-in-out infinite`,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ErrorPageIllustrated({
  code = 404,
  title = "Looks like you're lost in space",
  description = "The page you're looking for has drifted into another galaxy. Let's get you back to familiar territory.",
}: ErrorPageProps) {
  return (
    <div
      data-testid="error-page"
      className="relative min-h-screen flex flex-col items-center justify-center bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-50 overflow-hidden px-6"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />
      <StarField />

      <div className="relative z-10 flex flex-col items-center text-center max-w-lg">
        {/* Astronaut */}
        <div
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.1s" }}
        >
          <AstronautSvg />
        </div>

        {/* Error code */}
        <h1
          className="mt-6 text-8xl sm:text-9xl font-black tracking-tighter bg-gradient-to-br from-tertiary-500 via-secondary-500 to-tertiary-400 dark:from-tertiary-400 dark:via-secondary-400 dark:to-tertiary-300 bg-clip-text text-transparent select-none"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.25s" }}
        >
          {code}
        </h1>

        {/* Heading */}
        <h2
          className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-primary-800 dark:text-primary-100"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.4s" }}
        >
          {title}
        </h2>

        {/* Description */}
        <p
          className="mt-3 text-base text-primary-500 dark:text-primary-400 leading-relaxed max-w-sm"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.55s" }}
        >
          {description}
        </p>

        {/* CTAs */}
        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.7s" }}
        >
          <a
            href="/"
            className={[
              "group inline-flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white",
              "bg-gradient-to-r from-tertiary-600 to-tertiary-500 dark:from-tertiary-500 dark:to-tertiary-400",
              "shadow-lg shadow-tertiary-500/25 dark:shadow-tertiary-400/20",
              `transition-all duration-300 [transition-timing-function:${SPRING}]`,
              "hover:shadow-xl hover:shadow-tertiary-500/30 hover:-translate-y-0.5",
              "active:translate-y-0 active:shadow-md",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
            ].join(" ")}
          >
            <House weight="bold" className="w-4 h-4" />
            Go Home
          </a>
          <button
            onClick={() => { if (typeof window !== "undefined") window.history.back(); }}
            className={[
              "inline-flex items-center gap-2 rounded-xl border border-primary-300 dark:border-primary-700 px-7 py-3 text-sm font-semibold",
              "text-primary-700 dark:text-primary-200 bg-primary-100/60 dark:bg-primary-900/40 backdrop-blur-sm",
              `transition-all duration-300 [transition-timing-function:${SPRING}]`,
              "hover:border-secondary-400 dark:hover:border-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-400 hover:-translate-y-0.5",
              "active:translate-y-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400",
            ].join(" ")}
          >
            <ArrowLeft weight="bold" className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
