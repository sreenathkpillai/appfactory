"use client";

import * as React from "react";
import { House, ArrowCounterClockwise } from "@phosphor-icons/react";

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
@keyframes fade-up{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fade-in{0%{opacity:0}100%{opacity:1}}
@keyframes pulse-glow{0%,100%{opacity:0.4}50%{opacity:0.8}}
@keyframes wiggle{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}
`;

/* ------------------------------------------------------------------ */
/*  Particle system                                                    */
/* ------------------------------------------------------------------ */

interface Particle {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  char: string;
}

/* Encoded digit patterns: each digit is 7 rows of 5 bits, packed as hex per row */
const DIGIT_HEX: Record<string, string[]> = {
  "0": ["0e","11","11","11","11","11","0e"],
  "1": ["04","0c","04","04","04","04","0e"],
  "2": ["0e","11","01","06","08","10","1f"],
  "3": ["0e","11","01","06","01","11","0e"],
  "4": ["12","12","12","1f","02","02","02"],
  "5": ["1f","10","1e","01","01","11","0e"],
  "6": ["0e","10","10","1e","11","11","0e"],
  "7": ["1f","01","02","04","04","04","04"],
  "8": ["0e","11","11","0e","11","11","0e"],
  "9": ["0e","11","11","0f","01","01","0e"],
};

function decodePattern(hex: string[]): number[][] {
  return hex.map((h) => {
    const n = parseInt(h, 16);
    return [n >> 4 & 1, n >> 3 & 1, n >> 2 & 1, n >> 1 & 1, n & 1];
  });
}

function buildParticles(code: string, canvasW: number, canvasH: number): Particle[] {
  const particles: Particle[] = [];
  const digits = code.split("");
  const cellSize = Math.min(canvasW / (digits.length * 6 + 1), canvasH / 9);
  const totalW = digits.length * 6 * cellSize;
  const totalH = 7 * cellSize;
  const startX = (canvasW - totalW) / 2;
  const startY = (canvasH - totalH) / 2 - cellSize;
  const chars = ["*", "+", "#", "@", "%", "&", "~", "^"];

  digits.forEach((d, di) => {
    const pattern = decodePattern(DIGIT_HEX[d] ?? DIGIT_HEX["0"]);
    pattern.forEach((row, ry) => {
      row.forEach((cell, cx) => {
        if (!cell) return;
        const bx = startX + (di * 6 + cx) * cellSize + cellSize / 2;
        const by = startY + ry * cellSize + cellSize / 2;
        particles.push({
          baseX: bx,
          baseY: by,
          x: bx + (Math.random() - 0.5) * 2,
          y: by + (Math.random() - 0.5) * 2,
          vx: 0,
          vy: 0,
          size: cellSize * 0.65,
          char: chars[Math.floor(Math.random() * chars.length)],
        });
      });
    });
  });

  return particles;
}

function useParticleCanvas(code: string) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const particlesRef = React.useRef<Particle[]>([]);
  const mouseRef = React.useRef({ x: -9999, y: -9999 });
  const rafRef = React.useRef<number>(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      particlesRef.current = buildParticles(code, rect.width, rect.height);
    }

    resize();
    window.addEventListener("resize", resize);

    function handleMove(e: MouseEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function handleLeave() {
      mouseRef.current = { x: -9999, y: -9999 };
    }

    canvas.addEventListener("mousemove", handleMove);
    canvas.addEventListener("mouseleave", handleLeave);

    /* Touch support */
    function handleTouch(e: TouchEvent) {
      if (!canvas || !e.touches[0]) return;
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    canvas.addEventListener("touchmove", handleTouch, { passive: true });
    canvas.addEventListener("touchend", handleLeave);

    const SCATTER_RADIUS = 90;
    const SCATTER_FORCE = 12;
    const RETURN_SPEED = 0.06;
    const FRICTION = 0.88;

    function animate() {
      if (!canvas || !ctx) return;
      const { width: w, height: h } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, w, h);

      const style = getComputedStyle(document.documentElement);
      const isDark = document.documentElement.classList.contains("dark");
      const particleColor = isDark
        ? (style.getPropertyValue("--color-tertiary-400") || "#a78bfa").trim()
        : (style.getPropertyValue("--color-tertiary-600") || "#7c3aed").trim();

      for (const p of particlesRef.current) {
        const dx = mouseRef.current.x - p.x;
        const dy = mouseRef.current.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < SCATTER_RADIUS && dist > 0) {
          const force = (SCATTER_RADIUS - dist) / SCATTER_RADIUS * SCATTER_FORCE;
          p.vx -= (dx / dist) * force;
          p.vy -= (dy / dist) * force;
        }

        const homeX = p.baseX - p.x;
        const homeY = p.baseY - p.y;
        p.vx += homeX * RETURN_SPEED;
        p.vy += homeY * RETURN_SPEED;
        p.vx *= FRICTION;
        p.vy *= FRICTION;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = particleColor;
        ctx.font = `bold ${p.size}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = 0.85;
        ctx.fillText(p.char, p.x, p.y);
      }
      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(animate);
    }

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMove);
      canvas.removeEventListener("mouseleave", handleLeave);
      canvas.removeEventListener("touchmove", handleTouch);
      canvas.removeEventListener("touchend", handleLeave);
    };
  }, [code]);

  return canvasRef;
}

/* ------------------------------------------------------------------ */
/*  Fun facts                                                          */
/* ------------------------------------------------------------------ */

const FUN_FACTS = [
  "The average person will spend 6 months of their life waiting for red lights.",
  "Honey never spoils. Archaeologists found 3000-year-old honey that was still edible.",
  "A group of flamingos is called a 'flamboyance'.",
  "The shortest war in history lasted 38 minutes.",
  "Octopuses have three hearts and blue blood.",
  "Bananas are berries, but strawberries aren't.",
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ErrorPageInteractive({
  code = 404,
  title = "Well, this is awkward",
  description = "The page you're looking for has vanished. Try scattering the numbers with your cursor while you're here.",
}: ErrorPageProps) {
  const canvasRef = useParticleCanvas(String(code));
  const [fact, setFact] = React.useState("");

  React.useEffect(() => {
    setFact(FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)]);
  }, []);

  function shuffleFact() {
    setFact(FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)]);
  }

  return (
    <div
      data-testid="error-page"
      className="relative min-h-screen flex flex-col items-center justify-center bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-50 overflow-hidden"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Ambient bg */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div
          className="absolute top-[20%] left-[30%] w-[50vw] h-[50vw] rounded-full bg-tertiary-500/6 dark:bg-tertiary-400/4 blur-[120px]"
          style={{ animation: "pulse-glow 6s ease-in-out infinite" }}
        />
        <div
          className="absolute bottom-[10%] right-[20%] w-[40vw] h-[40vw] rounded-full bg-secondary-500/6 dark:bg-secondary-400/4 blur-[100px]"
          style={{ animation: "pulse-glow 8s ease-in-out infinite 2s" }}
        />
      </div>

      {/* Particle canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-10 w-full h-full cursor-crosshair"
        style={{ animation: `fade-in 1s ${SPRING} both`, animationDelay: "0.2s" }}
      />

      {/* Content overlay */}
      <div className="relative z-20 flex flex-col items-center text-center pointer-events-none px-6 mt-[28vh]">
        {/* Title */}
        <h2
          className="text-2xl sm:text-3xl font-bold tracking-tight text-primary-800 dark:text-primary-100"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.5s" }}
        >
          {title}
        </h2>

        {/* Description */}
        <p
          className="mt-3 text-sm sm:text-base text-primary-500 dark:text-primary-400 leading-relaxed max-w-sm"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.65s" }}
        >
          {description}
        </p>

        {/* Fun fact */}
        <div
          className="mt-8 max-w-sm pointer-events-auto"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.8s" }}
        >
          <div className="rounded-xl border border-primary-200/60 dark:border-primary-800/60 bg-primary-100/60 dark:bg-primary-900/40 backdrop-blur-md px-5 py-4">
            <p className="text-xs uppercase tracking-widest font-medium text-secondary-500 dark:text-secondary-400 mb-2">
              While you&apos;re here...
            </p>
            <p className="text-sm text-primary-600 dark:text-primary-300 leading-relaxed">
              {fact}
            </p>
            <button
              onClick={shuffleFact}
              className={[
                "mt-3 inline-flex items-center gap-1.5 text-xs font-medium",
                "text-tertiary-500 dark:text-tertiary-400",
                `transition-all duration-200 [transition-timing-function:${SPRING}]`,
                "hover:text-tertiary-600 dark:hover:text-tertiary-300",
                "active:scale-95",
              ].join(" ")}
              style={{ animation: "wiggle 0.4s ease-in-out" }}
              aria-label="Show another fun fact"
            >
              <ArrowCounterClockwise weight="bold" className="w-3 h-3" />
              Another one
            </button>
          </div>
        </div>

        {/* CTA */}
        <div
          className="mt-8 pointer-events-auto"
          style={{ animation: `fade-up 0.7s ${SPRING} both`, animationDelay: "0.95s" }}
        >
          <a
            href="/"
            className={[
              "group inline-flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white",
              "bg-gradient-to-r from-tertiary-600 to-secondary-500 dark:from-tertiary-500 dark:to-secondary-400",
              "shadow-lg shadow-tertiary-500/20 dark:shadow-tertiary-400/15",
              `transition-all duration-300 [transition-timing-function:${SPRING}]`,
              "hover:shadow-xl hover:-translate-y-0.5",
              "active:translate-y-0 active:shadow-md",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
            ].join(" ")}
          >
            <House weight="bold" className="w-4 h-4" />
            Take me home
          </a>
        </div>
      </div>
    </div>
  );
}
