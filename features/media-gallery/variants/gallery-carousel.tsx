"use client";

import * as React from "react";
import {
  CaretLeft,
  CaretRight,
  Play,
  Pause,
  Rows,
  DotsThree,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SlideItem {
  id: string;
  title: string;
  description: string;
  seed: string;
  width: number;
  height: number;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const AUTOPLAY_INTERVAL = 5000;

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes crossfadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes crossfadeOut{0%{opacity:1}100%{opacity:0}}
@keyframes progressFill{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes swipeHint{0%,100%{transform:translateX(0);opacity:0.6}50%{transform:translateX(-8px);opacity:1}}
@keyframes thumbSlideIn{0%{opacity:0;transform:scale(0.9)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const SLIDES: SlideItem[] = [
  { id: "1", title: "Alpine Meadows", description: "Rolling green meadows beneath snow-capped peaks at golden hour", seed: "alpine-meadows", width: 1200, height: 700 },
  { id: "2", title: "Neon District", description: "Rain-slicked streets reflecting vibrant neon signs in the city center", seed: "neon-district", width: 1200, height: 700 },
  { id: "3", title: "Coral Reef", description: "Underwater vista of colorful coral formations and tropical fish", seed: "coral-reef", width: 1200, height: 700 },
  { id: "4", title: "Autumn Forest", description: "Dense canopy of amber and crimson leaves along a winding trail", seed: "autumn-forest", width: 1200, height: 700 },
  { id: "5", title: "Desert Oasis", description: "A tranquil pool surrounded by palms in an endless sandy landscape", seed: "desert-oasis", width: 1200, height: 700 },
  { id: "6", title: "Northern Lights", description: "Swirling green and violet auroras dancing above a frozen lake", seed: "northern-lights", width: 1200, height: 700 },
  { id: "7", title: "Lavender Fields", description: "Rows of purple lavender stretching toward distant hills at sunset", seed: "lavender-fields", width: 1200, height: 700 },
  { id: "8", title: "Glass Tower", description: "Modern skyscraper reflecting clouds and the surrounding cityscape", seed: "glass-tower", width: 1200, height: 700 },
  { id: "9", title: "Volcanic Shore", description: "Black sand beach with crashing waves and volcanic rock formations", seed: "volcanic-shore", width: 1200, height: 700 },
  { id: "10", title: "Cherry Blossoms", description: "Delicate pink blossoms framing a serene temple garden path", seed: "cherry-blossoms", width: 1200, height: 700 },
  { id: "11", title: "Frozen Waterfall", description: "A cascading waterfall frozen mid-flow in crystalline blue ice", seed: "frozen-waterfall", width: 1200, height: 700 },
  { id: "12", title: "Savanna Sunset", description: "Silhouetted acacia trees against a fiery orange African sky", seed: "savanna-sunset", width: 1200, height: 700 },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function GalleryCarousel() {
  const [current, setCurrent] = React.useState(0);
  const [prev, setPrev] = React.useState<number | null>(null);
  const [autoPlay, setAutoPlay] = React.useState(false);
  const [progressKey, setProgressKey] = React.useState(0);
  const thumbStripRef = React.useRef<HTMLDivElement>(null);
  const autoPlayRef = React.useRef(autoPlay);

  autoPlayRef.current = autoPlay;

  const goTo = React.useCallback(
    (index: number) => {
      if (index === current || index < 0 || index >= SLIDES.length) return;
      setPrev(current);
      setCurrent(index);
      setProgressKey((k) => k + 1);
      setTimeout(() => setPrev(null), 500);
    },
    [current],
  );

  const goNext = React.useCallback(() => {
    goTo(current < SLIDES.length - 1 ? current + 1 : 0);
  }, [current, goTo]);

  const goPrev = React.useCallback(() => {
    goTo(current > 0 ? current - 1 : SLIDES.length - 1);
  }, [current, goTo]);

  /* Auto-play */
  React.useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      if (autoPlayRef.current) goNext();
    }, AUTOPLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [autoPlay, goNext]);

  /* Keyboard nav */
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
      if (e.key === " ") {
        e.preventDefault();
        setAutoPlay((p) => !p);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goNext, goPrev]);

  /* Scroll active thumbnail into view */
  React.useEffect(() => {
    if (!thumbStripRef.current) return;
    const thumb = thumbStripRef.current.children[current] as HTMLElement | undefined;
    if (thumb) {
      thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [current]);

  const slide = SLIDES[current];

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="max-w-5xl mx-auto" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-secondary-900 dark:text-secondary-50">
              Featured Gallery
            </h1>
            <p className="text-secondary-500 dark:text-secondary-400 mt-1">
              {SLIDES.length} curated images
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoPlay(!autoPlay)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all active:scale-[0.98]",
                autoPlay
                  ? "bg-primary-500 text-white border-primary-500"
                  : "bg-white dark:bg-secondary-900 border-secondary-200 dark:border-secondary-700 text-secondary-600 dark:text-secondary-400",
              )}
              aria-label={autoPlay ? "Pause auto-play" : "Start auto-play"}
            >
              {autoPlay ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
              {autoPlay ? "Pause" : "Auto-play"}
            </button>
          </div>
        </div>

        {/* Hero area */}
        <div className="relative rounded-2xl overflow-hidden bg-secondary-200 dark:bg-secondary-800 aspect-[12/7] shadow-lg shadow-secondary-300/30 dark:shadow-secondary-900/50">
          {/* Previous slide (crossfade out) */}
          {prev !== null && (
            <img
              key={`prev-${prev}`}
              src={`https://picsum.photos/seed/${SLIDES[prev].seed}/${SLIDES[prev].width}/${SLIDES[prev].height}`}
              alt={SLIDES[prev].title}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ animation: `crossfadeOut 0.5s ${SPRING} forwards` }}
            />
          )}

          {/* Current slide (crossfade in) */}
          <img
            key={`curr-${current}`}
            src={`https://picsum.photos/seed/${slide.seed}/${slide.width}/${slide.height}`}
            alt={slide.title}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ animation: `crossfadeIn 0.5s ${SPRING} both` }}
          />

          {/* Caption overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 bg-gradient-to-t from-secondary-950/80 via-secondary-950/30 to-transparent">
            <h2
              key={`title-${current}`}
              className="text-2xl md:text-3xl font-bold text-white mb-2"
              style={{ animation: `fadeInUp 0.4s ${SPRING} 0.1s both` }}
            >
              {slide.title}
            </h2>
            <p
              key={`desc-${current}`}
              className="text-secondary-200 text-sm md:text-base max-w-xl"
              style={{ animation: `fadeInUp 0.4s ${SPRING} 0.2s both` }}
            >
              {slide.description}
            </p>
          </div>

          {/* Prev / Next arrows */}
          <button
            onClick={goPrev}
            className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 backdrop-blur-xl text-white hover:bg-white/20 transition-all focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]"
            aria-label="Previous slide"
          >
            <CaretLeft size={24} />
          </button>
          <button
            onClick={goNext}
            className="absolute right-3 md:right-5 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 backdrop-blur-xl text-white hover:bg-white/20 transition-all focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]"
            aria-label="Next slide"
          >
            <CaretRight size={24} />
          </button>

          {/* Counter */}
          <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-xl text-white text-sm font-medium">
            {current + 1} of {SLIDES.length}
          </div>

          {/* Auto-play progress bar */}
          {autoPlay && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
              <div
                key={progressKey}
                className="h-full bg-primary-400 origin-left"
                style={{
                  animation: `progressFill ${AUTOPLAY_INTERVAL}ms linear both`,
                }}
              />
            </div>
          )}

          {/* Mobile swipe hint */}
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 md:hidden">
            <div
              className="flex items-center gap-1 text-white/60 text-xs"
              style={{ animation: "swipeHint 2s ease-in-out 3" }}
            >
              <CaretLeft size={12} />
              <span>Swipe</span>
              <CaretRight size={12} />
            </div>
          </div>
        </div>

        {/* Dot indicators (mobile) */}
        <div className="flex md:hidden items-center justify-center gap-1.5 mt-4">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => goTo(idx)}
              className={cn(
                "rounded-full transition-all",
                idx === current
                  ? "w-6 h-2 bg-primary-500"
                  : "w-2 h-2 bg-secondary-300 dark:bg-secondary-600 hover:bg-secondary-400",
              )}
              style={{ transition: `all 0.3s ${SPRING}` }}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* Thumbnail strip (desktop) */}
        <div className="hidden md:block mt-5">
          <div
            ref={thumbStripRef}
            className="flex gap-2 overflow-x-auto pb-2 scroll-smooth"
            style={{ scrollbarWidth: "thin", scrollbarColor: "var(--color-secondary-300) transparent" }}
          >
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => goTo(idx)}
                className={cn(
                  "relative flex-shrink-0 w-24 h-16 rounded-xl overflow-hidden transition-all focus-visible:ring-2 focus-visible:ring-primary-400",
                  idx === current
                    ? "ring-2 ring-primary-500 ring-offset-2 ring-offset-secondary-50 dark:ring-offset-secondary-950 scale-105"
                    : "opacity-60 hover:opacity-90 hover:scale-[1.02]",
                )}
                style={{
                  animation: `thumbSlideIn 0.4s ${SPRING} ${idx * 40}ms both`,
                  transition: `all 0.3s ${SPRING}`,
                }}
                aria-label={`Go to ${s.title}`}
              >
                <img
                  src={`https://picsum.photos/seed/${s.seed}/96/64`}
                  alt={s.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {idx === current && (
                  <div className="absolute inset-0 border-2 border-primary-500 rounded-xl" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Keyboard hints */}
        <div className="hidden md:flex items-center justify-center gap-4 mt-4 text-xs text-secondary-400 dark:text-secondary-500">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-secondary-200 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400 font-mono">&larr;</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-secondary-200 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400 font-mono">&rarr;</kbd>
            Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-2 py-0.5 rounded bg-secondary-200 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400 font-mono">Space</kbd>
            Auto-play
          </span>
        </div>
      </div>
    </div>
  );
}
