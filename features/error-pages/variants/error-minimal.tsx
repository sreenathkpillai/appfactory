"use client";

import * as React from "react";
import { ArrowRight } from "@phosphor-icons/react";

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
@keyframes fade-up{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fade-in{0%{opacity:0}100%{opacity:1}}
@keyframes line-grow{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
`;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ErrorPageMinimal({
  code = 404,
  title = "Page not found",
  description = "The page you were looking for doesn't exist or has been moved.",
}: ErrorPageProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });

  /* --- Mouse parallax --- */
  React.useEffect(() => {
    function handleMove(e: MouseEvent) {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      setOffset({ x: dx * 18, y: dy * 12 });
    }
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="error-page"
      className="relative min-h-screen flex flex-col items-center justify-center bg-primary-50 dark:bg-primary-950 overflow-hidden px-6"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Subtle ambient gradient */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] rounded-full bg-tertiary-500/5 dark:bg-tertiary-400/4 blur-[140px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl">
        {/* Giant error code with parallax */}
        <div
          className="select-none"
          style={{
            animation: `fade-in 1s ${SPRING} both`,
            animationDelay: "0.1s",
            transform: `translate(${offset.x}px, ${offset.y}px)`,
            transition: "transform 0.15s ease-out",
          }}
        >
          <span
            className="block text-[20vw] sm:text-[18vw] md:text-[16vw] font-black leading-none tracking-tighter bg-gradient-to-b from-primary-300 via-tertiary-400 to-secondary-500 dark:from-primary-600 dark:via-tertiary-500 dark:to-secondary-400 bg-clip-text text-transparent"
            style={{
              WebkitBackgroundClip: "text",
            }}
          >
            {code}
          </span>
        </div>

        {/* Divider line */}
        <div
          className="w-16 h-px bg-gradient-to-r from-transparent via-tertiary-400 dark:via-tertiary-500 to-transparent origin-center"
          style={{
            animation: `line-grow 0.8s ${SPRING} both`,
            animationDelay: "0.5s",
          }}
        />

        {/* Title */}
        <h1
          className="mt-8 text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-primary-800 dark:text-primary-100"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.6s" }}
        >
          {title}
        </h1>

        {/* Description */}
        <p
          className="mt-4 text-base sm:text-lg text-primary-500 dark:text-primary-400 leading-relaxed max-w-md font-light"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.75s" }}
        >
          {description}
        </p>

        {/* CTA */}
        <div
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.9s" }}
          className="mt-12"
        >
          <a
            href="/"
            className={[
              "group inline-flex items-center gap-3 text-sm font-medium",
              "text-tertiary-600 dark:text-tertiary-400",
              `transition-all duration-300 [transition-timing-function:${SPRING}]`,
              "hover:text-tertiary-700 dark:hover:text-tertiary-300",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 focus-visible:ring-offset-4 focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950 rounded-sm",
            ].join(" ")}
          >
            <span className="relative">
              Return home
              <span className="absolute -bottom-0.5 left-0 w-full h-px bg-tertiary-500/40 dark:bg-tertiary-400/40 origin-left transition-transform duration-300 scale-x-0 group-hover:scale-x-100" />
            </span>
            <ArrowRight
              weight="bold"
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>
        </div>
      </div>

      {/* Bottom accent line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-400/30 dark:via-secondary-500/20 to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
