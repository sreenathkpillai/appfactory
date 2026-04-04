"use client";

import * as React from "react";
import {
  Megaphone,
  Sparkle,
  Lightning,
  ShieldCheck,
  UsersThree,
  CaretLeft,
  CaretRight,
  X,
  Check,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Slide {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  gradientFrom: string;
  gradientTo: string;
  icon: typeof Sparkle;
  iconColor: string;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95) translateY(8px)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes slideInRight{0%{opacity:0;transform:translateX(40px)}100%{opacity:1;transform:translateX(0)}}
@keyframes slideInLeft{0%{opacity:0;transform:translateX(-40px)}100%{opacity:1;transform:translateX(0)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const SLIDES: Slide[] = [
  {
    id: "1",
    title: "Collaborative Editing",
    description: "Work together in real time with live cursors, inline comments, and automatic conflict resolution. Up to 25 editors per document.",
    highlights: [
      "Live cursor presence for all editors",
      "Inline threaded comments with @mentions",
      "Conflict-free operational transforms",
    ],
    gradientFrom: "from-tertiary-400",
    gradientTo: "to-tertiary-600",
    icon: UsersThree,
    iconColor: "text-white/90",
  },
  {
    id: "2",
    title: "Performance Boost",
    description: "Dashboard loads 60% faster with virtualized rendering, optimized queries, and service worker caching. Even 10k-row datasets feel instant.",
    highlights: [
      "Virtualized tables for large datasets",
      "Prisma query batching cuts DB calls by 4x",
      "Offline-ready with service worker shell",
    ],
    gradientFrom: "from-primary-400",
    gradientTo: "to-primary-600",
    icon: Lightning,
    iconColor: "text-white/90",
  },
  {
    id: "3",
    title: "Custom Webhooks",
    description: "Build outbound webhooks with a visual editor. Choose event types, set retry policies, and inspect delivery logs with full request/response detail.",
    highlights: [
      "Visual webhook builder UI",
      "Exponential backoff retries",
      "HMAC signature verification",
    ],
    gradientFrom: "from-secondary-400",
    gradientTo: "to-secondary-600",
    icon: Sparkle,
    iconColor: "text-white/90",
  },
  {
    id: "4",
    title: "Security Hardening",
    description: "Patched XSS vulnerability in markdown renderer, added CSP headers, and completed WCAG 2.2 AA compliance across all portal pages.",
    highlights: [
      "DOMPurify sanitization on all markdown",
      "Content Security Policy headers enforced",
      "Full keyboard navigation support",
    ],
    gradientFrom: "from-error-400",
    gradientTo: "to-error-600",
    icon: ShieldCheck,
    iconColor: "text-white/90",
  },
];

const UPDATE_COUNT = 4;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ChangelogModal() {
  const [isOpen, setIsOpen] = React.useState(true);
  const [current, setCurrent] = React.useState(0);
  const [direction, setDirection] = React.useState<"left" | "right">("right");
  const [dontShow, setDontShow] = React.useState(false);
  const [animKey, setAnimKey] = React.useState(0);
  const modalRef = React.useRef<HTMLDivElement>(null);

  const slide = SLIDES[current];
  const isFirst = current === 0;
  const isLast = current === SLIDES.length - 1;
  const progress = ((current + 1) / SLIDES.length) * 100;

  const goTo = (idx: number) => {
    setDirection(idx > current ? "right" : "left");
    setCurrent(idx);
    setAnimKey((k) => k + 1);
  };

  const next = () => { if (!isLast) goTo(current + 1); };
  const prev = () => { if (!isFirst) goTo(current - 1); };

  const dismiss = () => setIsOpen(false);

  // Keyboard navigation
  React.useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, current]);

  // Focus trap hint: focus modal on open
  React.useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen) {
    return (
      <div
        data-testid="changelog-page"
        className="min-h-screen bg-primary-50 dark:bg-primary-950 flex items-center justify-center px-4"
      >
        <style dangerouslySetInnerHTML={{ __html: KF }} />
        <div className="text-center">
          <button
            type="button"
            onClick={() => { setIsOpen(true); setCurrent(0); setAnimKey((k) => k + 1); }}
            className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-tertiary-600 dark:bg-tertiary-500 text-white text-sm font-medium hover:bg-tertiary-700 dark:hover:bg-tertiary-400 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400"
          >
            <Megaphone weight="duotone" className="w-4 h-4" />
            What&apos;s New
            <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-error-500 text-white text-[10px] font-bold flex items-center justify-center">
              {UPDATE_COUNT}
            </span>
          </button>
          <p className="mt-4 text-xs text-primary-400 dark:text-primary-500">
            {dontShow ? "You chose not to see this again." : "Click to see recent updates."}
          </p>
        </div>
      </div>
    );
  }

  const Icon = slide.icon;
  const slideAnim = direction === "right" ? "slideInRight" : "slideInLeft";

  return (
    <div
      data-testid="changelog-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 flex items-center justify-center px-4"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Overlay */}
      <div
        className="fixed inset-0 bg-primary-950/40 dark:bg-primary-950/60 backdrop-blur-sm z-40"
        style={{ animation: `fadeIn 0.3s ${SPRING} both` }}
        onClick={dismiss}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="What's new"
        tabIndex={-1}
        className="fixed z-50 w-full max-w-lg mx-auto bg-white/90 dark:bg-primary-900/80 backdrop-blur-xl border border-primary-200/60 dark:border-primary-800/50 rounded-2xl shadow-xl shadow-primary-200/20 dark:shadow-primary-950/40 overflow-hidden focus:outline-none"
        style={{ animation: `scaleIn 0.4s ${SPRING} both` }}
      >
        {/* Progress bar */}
        <div className="h-1 bg-primary-100 dark:bg-primary-800/50">
          <div
            className="h-full bg-tertiary-500 dark:bg-tertiary-400 transition-all duration-500"
            style={{ width: `${progress}%`, transitionTimingFunction: SPRING }}
          />
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-primary-100/80 dark:bg-primary-800/50 flex items-center justify-center text-primary-500 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/50 transition-colors z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 active:scale-[0.98]"
        >
          <X weight="bold" className="w-4 h-4" />
        </button>

        {/* Slide content */}
        <div key={animKey} style={{ animation: `${slideAnim} 0.4s ${SPRING} both` }}>
          {/* Illustration area */}
          <div className={cn(
            "h-48 bg-gradient-to-br flex items-center justify-center",
            slide.gradientFrom, slide.gradientTo
          )}>
            <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Icon weight="duotone" className={cn("w-10 h-10", slide.iconColor)} />
            </div>
          </div>

          {/* Text content */}
          <div className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-primary-400 dark:text-primary-500 uppercase tracking-wider">
                Update {current + 1} of {SLIDES.length}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-50 mb-2">
              {slide.title}
            </h2>
            <p className="text-sm text-primary-600 dark:text-primary-400 leading-relaxed mb-4">
              {slide.description}
            </p>

            {/* Highlights */}
            <ul className="space-y-2 mb-6">
              {slide.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-primary-700 dark:text-primary-300">
                  <Check weight="bold" className="w-3.5 h-3.5 text-tertiary-500 dark:text-tertiary-400 mt-0.5 flex-shrink-0" />
                  {h}
                </li>
              ))}
            </ul>

            {/* Dot indicators */}
            <div className="flex items-center justify-center gap-2 mb-5">
              {SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={cn(
                    "rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400",
                    i === current
                      ? "w-6 h-2 bg-tertiary-500 dark:bg-tertiary-400"
                      : "w-2 h-2 bg-primary-200 dark:bg-primary-700 hover:bg-primary-300 dark:hover:bg-primary-600"
                  )}
                />
              ))}
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={dismiss}
                className="px-4 py-2 rounded-lg text-xs font-medium text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 active:scale-[0.98]"
              >
                Skip
              </button>

              <div className="flex items-center gap-2">
                {!isFirst && (
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous slide"
                    className="flex items-center gap-1 px-3 py-2 rounded-lg bg-primary-100 dark:bg-primary-800/50 text-xs font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-700/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 active:scale-[0.98]"
                  >
                    <CaretLeft weight="bold" className="w-3 h-3" />
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={isLast ? dismiss : next}
                  aria-label={isLast ? "Dismiss dialog" : "Next slide"}
                  className="flex items-center gap-1 px-4 py-2 rounded-lg bg-tertiary-600 dark:bg-tertiary-500 text-white text-xs font-medium hover:bg-tertiary-700 dark:hover:bg-tertiary-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 active:scale-[0.98]"
                >
                  {isLast ? "Got it" : "Next"}
                  {!isLast && <CaretRight weight="bold" className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Don't show again */}
            <div className="mt-4 pt-3 border-t border-primary-100 dark:border-primary-800/50 flex items-center justify-center">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div
                  className={cn(
                    "w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200",
                    dontShow
                      ? "bg-tertiary-500 dark:bg-tertiary-400 border-tertiary-500 dark:border-tertiary-400"
                      : "border-primary-300 dark:border-primary-600 group-hover:border-primary-400 dark:group-hover:border-primary-500"
                  )}
                >
                  {dontShow && <Check weight="bold" className="w-2.5 h-2.5 text-white" />}
                </div>
                <input
                  type="checkbox"
                  checked={dontShow}
                  onChange={(e) => setDontShow(e.target.checked)}
                  className="sr-only"
                  aria-label="Don't show this again"
                />
                <span className="text-xs text-primary-400 dark:text-primary-500">
                  Don&apos;t show again
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
