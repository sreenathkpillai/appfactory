"use client";

import { useState, useId } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

/**
 * Google "G" logo — exact brand paths, four-color multipart SVG.
 * Rendered at 20×20 inside a constrained icon wrapper.
 */
function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

/**
 * GitHub mark — official Invertocat path, renders in currentColor.
 * The parent button controls the color via its text class.
 */
function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5 shrink-0"
    >
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

/** Spinner — used inside social buttons and the email submit button. */
function Spinner({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={cn("h-4 w-4 animate-spin", className)}
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-25"
      />
      <path
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        className="opacity-75"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Ambient background — noise texture drawn via SVG filter
// ---------------------------------------------------------------------------

/**
 * NoiseLayer — an absolutely-positioned SVG that adds subtle film-grain texture
 * to the background. It composites via `mix-blend-mode: overlay` at very low
 * opacity, so it reads only as surface richness, never as visual noise.
 * aria-hidden so it is invisible to assistive technology.
 */
function NoiseLayer() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035]"
      style={{ mixBlendMode: "overlay" }}
    >
      <filter id="noise-filter">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.65"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noise-filter)" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Grid overlay — reinforces the "precision tool" aesthetic
// ---------------------------------------------------------------------------

function GridLines() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.025]"
    >
      <defs>
        <pattern
          id="grid"
          x="0"
          y="0"
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 48 0 L 0 0 0 48"
            fill="none"
            stroke="white"
            strokeWidth="0.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Social provider config — centralised so adding a third provider is trivial
// ---------------------------------------------------------------------------

interface SocialProvider {
  id: string;
  label: string;
  loadingLabel: string;
  icon: React.ReactNode;
  /** Visual treatment: "light" (white pill) or "dark" (near-black pill). */
  treatment: "light" | "dark";
  testId: string;
  /** Glow color emitted on hover, expressed as an rgba() value for box-shadow. */
  glowColor: string;
}

const SOCIAL_PROVIDERS: SocialProvider[] = [
  {
    id: "google",
    label: "Continue with Google",
    loadingLabel: "Connecting to Google…",
    icon: <GoogleIcon />,
    treatment: "light",
    testId: "auth-login-google-btn",
    glowColor: "rgba(66, 133, 244, 0.22)",
  },
  {
    id: "github",
    label: "Continue with GitHub",
    loadingLabel: "Connecting to GitHub…",
    icon: <GitHubIcon />,
    treatment: "dark",
    testId: "auth-login-github-btn",
    glowColor: "rgba(255, 255, 255, 0.1)",
  },
];

// ---------------------------------------------------------------------------
// SocialButton — large, tactile social provider button
// ---------------------------------------------------------------------------

interface SocialButtonProps {
  provider: SocialProvider;
  loading: string | null;
  onClick: (id: string) => void;
}

/**
 * SocialButton renders each OAuth provider as a large, touch-friendly pill.
 *
 * Google: white surface, grey border, coloured icon — mirrors the canonical
 * Google sign-in button spec (matching user expectations from prior exposure).
 *
 * GitHub: near-black surface, white text — mirrors GitHub's own dark brand
 * aesthetic, which users recognise immediately.
 *
 * Both buttons emit a contextual glow via box-shadow on hover, driven by
 * the provider's `glowColor`. The glow is layered separately from the
 * background so it never bleeds into the card glass.
 *
 * Press-down scale (active:scale-[0.97]) provides physical "click" feedback
 * that flat buttons miss. Duration is 100ms — fast enough to feel immediate.
 */
function SocialButton({ provider, loading, onClick }: SocialButtonProps) {
  const isThisLoading = loading === provider.id;
  const isAnyLoading = loading !== null;

  const lightStyles = cn(
    "bg-white text-[#3c4043]",
    "border border-[rgba(0,0,0,0.12)]",
    "hover:bg-[#f8f8f8]",
    "shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)]",
    "hover:shadow-[0_2px_8px_rgba(0,0,0,0.12),0_1px_3px_rgba(0,0,0,0.08)]"
  );

  const darkStyles = cn(
    "bg-[#161b22] text-white",
    "border border-[rgba(255,255,255,0.08)]",
    "hover:bg-[#1c2128]",
    "shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)]",
    "hover:shadow-[0_2px_10px_rgba(0,0,0,0.4),0_1px_4px_rgba(0,0,0,0.25)]"
  );

  return (
    <button
      type="button"
      onClick={() => onClick(provider.id)}
      disabled={isAnyLoading}
      data-testid={provider.testId}
      aria-label={provider.label}
      aria-busy={isThisLoading}
      style={
        !isAnyLoading
          ? ({
              "--btn-glow": provider.glowColor,
            } as React.CSSProperties)
          : undefined
      }
      className={cn(
        // Layout
        "group relative flex w-full items-center justify-center gap-3",
        "rounded-2xl px-5 py-[14px]",
        // Typography
        "text-[14.5px] font-semibold tracking-[-0.01em]",
        // Transition — all properties except transform (handled separately)
        "transition-all duration-200 ease-out",
        // Scale press — physical "click" feedback
        "active:scale-[0.97] active:duration-[80ms]",
        // Focus ring — visible in keyboard nav
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
        // Disabled state
        "disabled:pointer-events-none disabled:opacity-40",
        // Provider-specific surface
        provider.treatment === "light" ? lightStyles : darkStyles,
        // Hover glow — uses CSS custom property set inline above
        "hover:[box-shadow:0_0_0_1px_var(--btn-glow,transparent),0_4px_16px_var(--btn-glow,transparent)]"
      )}
    >
      {/* Icon container — fixed width so text stays centred */}
      <span className="absolute left-5 flex items-center">
        {isThisLoading ? (
          <Spinner
            className={
              provider.treatment === "light" ? "text-[#3c4043]" : "text-white"
            }
          />
        ) : (
          provider.icon
        )}
      </span>

      {/* Label */}
      <span>
        {isThisLoading ? provider.loadingLabel : provider.label}
      </span>

      {/*
       * Shimmer sweep — white gradient that slides across on hover.
       * Opacity is very low (10%) so it reads as gloss, not flash.
       * Skipped entirely when prefers-reduced-motion: reduce is set.
       */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-2xl",
          "-translate-x-full",
          provider.treatment === "light"
            ? "bg-gradient-to-r from-transparent via-black/[0.04] to-transparent"
            : "bg-gradient-to-r from-transparent via-white/[0.07] to-transparent",
          "motion-safe:transition-transform motion-safe:duration-500",
          "motion-safe:group-hover:translate-x-full"
        )}
      />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Divider — "or continue with email"
// ---------------------------------------------------------------------------

function Divider() {
  return (
    <div className="relative my-8 flex items-center" role="separator">
      {/* Rule lines */}
      <div className="h-px flex-1 bg-white/[0.08]" />
      <span className="mx-4 text-[11px] font-medium uppercase tracking-[0.12em] text-white/30 select-none">
        or continue with email
      </span>
      <div className="h-px flex-1 bg-white/[0.08]" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// EmailSection — magic-link fallback
// ---------------------------------------------------------------------------

interface EmailSectionProps {
  loading: string | null;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  emailInputId: string;
}

/**
 * EmailSection — magic-link email fallback.
 *
 * The email input uses a dark-glass surface (bg-white/[0.06]) with a subtle
 * border that brightens on focus. This keeps visual continuity with the card
 * background rather than popping out as an alien white rectangle.
 *
 * The submit button inherits the primary color from CSS custom properties,
 * so it automatically adapts to the project's theme palette. A shimmer
 * sweep identical to the one in email-password-basic.tsx provides brand
 * consistency across variants.
 */
function EmailSection({ loading, onSubmit, emailInputId }: EmailSectionProps) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3">
      {/* Email input */}
      <div className="relative">
        <label
          htmlFor={emailInputId}
          className="sr-only"
        >
          Email address
        </label>
        <input
          id={emailInputId}
          name="email"
          type="email"
          placeholder="you@example.com"
          required
          autoComplete="email"
          data-testid="auth-login-email-input"
          disabled={loading !== null}
          className={cn(
            "w-full rounded-xl border px-4 py-3.5 text-sm leading-normal",
            // Dark-glass surface — readable but not jarring against the card
            "bg-white/[0.06] text-white",
            "placeholder:text-white/30",
            "border-white/[0.1]",
            // Focus state
            "outline-none transition-all duration-200",
            "focus:border-white/30 focus:bg-white/[0.09]",
            "focus:ring-2 focus:ring-white/10 focus:ring-offset-0",
            // Disabled
            "disabled:pointer-events-none disabled:opacity-40"
          )}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading !== null}
        data-testid="auth-login-submit"
        className={cn(
          // Geometry
          "group relative w-full overflow-hidden rounded-xl",
          "px-6 py-3.5 text-sm font-semibold text-white",
          // Primary gradient — resolves to project's primary-500/600 tokens
          "bg-gradient-to-r from-primary-500 to-primary-600",
          "shadow-md shadow-primary-500/30",
          // Hover — deepen gradient and lift shadow
          "hover:from-primary-600 hover:to-primary-700",
          "hover:shadow-lg hover:shadow-primary-500/40",
          // Active press
          "active:scale-[0.98] active:duration-[80ms]",
          // Transition
          "transition-all duration-200 ease-out",
          // Disabled
          "disabled:pointer-events-none disabled:opacity-50",
          // Focus ring
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        )}
      >
        {/* Shimmer sweep */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0",
            "-translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent",
            "motion-safe:transition-transform motion-safe:duration-500",
            "motion-safe:group-hover:translate-x-full"
          )}
        />

        {loading === "email" ? (
          <span className="flex items-center justify-center gap-2.5">
            <Spinner />
            Sending link…
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            Send sign-in link
            {/* Nudge arrow — appears on hover */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(
                "h-4 w-4 -translate-x-1 opacity-0",
                "transition-all duration-200",
                "group-hover:translate-x-0 group-hover:opacity-100"
              )}
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </span>
        )}
      </button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Root component
// ---------------------------------------------------------------------------

/**
 * SocialOAuthLogin — Dark cinematic full-page variant.
 *
 * Visual grammar:
 * ─ Full-viewport dark background: a near-black base (#09090b) layered with
 *   a single radial accent orb behind the card. The orb uses the project's
 *   primary color token via a CSS custom property fallback chain, so it
 *   automatically matches the generated app's palette.
 * ─ Card: frosted glass (backdrop-filter: blur + bg-white/[0.04]) with a
 *   hairline white border and a subtle inner highlight at the top edge.
 *   This is the same glassmorphism recipe used by Linear and Vercel's dark
 *   surfaces — layered transparency, not just a flat dark rectangle.
 * ─ Google button: white pill with the canonical four-color G mark. This
 *   matches Google's own sign-in button spec and triggers zero cognitive
 *   friction from users who have seen it on thousands of other sites.
 * ─ GitHub button: near-black (#161b22) with white mark and text — GitHub's
 *   own dark brand palette, instantly recognisable.
 * ─ Email section: dark-glass input + primary-gradient CTA. The visual weight
 *   hierarchy is deliberate: social buttons > divider > email fallback.
 *
 * Animations:
 * ─ Orb: slow float loop (12s). Plays only with prefers-reduced-motion: no-preference.
 * ─ Card entrance: fadeSlideUp — 400ms ease-out, 80ms delay. One-shot, not looping.
 * ─ Social buttons: shimmer sweep on hover, glow box-shadow transition.
 * ─ All keyframes are defined in the inline <style> tag to keep the component
 *   fully self-contained (no dependency on globals.css).
 *
 * Accessibility:
 * ─ aria-busy on social buttons during loading.
 * ─ role="alert" on error banner — screen readers announce it immediately.
 * ─ sr-only label on email input — visual placeholder is not a replacement.
 * ─ All interactive elements have visible focus-visible rings.
 * ─ Tab order follows reading order: Google → GitHub → email → submit.
 * ─ Decorative elements (orb, noise, grid) are aria-hidden.
 */
export default function SocialOAuthLogin() {
  const router = useRouter();
  const instanceId = useId();
  const emailInputId = `${instanceId}-email`;

  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleSocialSignIn(provider: string) {
    setError("");
    setLoading(provider);
    try {
      await signIn(provider, { callbackUrl: "/dashboard" });
      // signIn with callbackUrl navigates the browser — code below only runs on error
    } catch {
      setError(`Could not connect to ${provider}. Please try again.`);
      setLoading(null);
    }
  }

  async function handleEmailSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = (formData.get("email") as string).trim();

    setError("");
    setLoading("email");

    try {
      const result = await signIn("email", {
        email,
        callbackUrl: "/dashboard",
        redirect: false,
      });

      if (result?.error) {
        setError("Could not send sign-in link. Please check your email address.");
        setLoading(null);
      } else {
        // Show a success state — navigate to a confirmation page or show inline
        router.push("/login?check-email=1");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(null);
    }
  }

  return (
    <>
      {/*
       * Keyframes live here so the component is self-contained.
       * `orbFloat` and `cardEntrance` are gated behind a media query so
       * prefers-reduced-motion: reduce users never see motion.
       */}
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes orbFloat {
            0%, 100% { transform: translate(-50%, -50%) scale(1); }
            30%       { transform: translate(-50%, -50%) scale(1.06) translateY(-18px); }
            65%       { transform: translate(-50%, -50%) scale(0.96) translateY(12px); }
          }
          @keyframes cardEntrance {
            from {
              opacity: 0;
              transform: translateY(20px) scale(0.98);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
        }
        /* Static fallback — card just fades in with no movement */
        @media (prefers-reduced-motion: reduce) {
          @keyframes cardEntrance {
            from { opacity: 0; }
            to   { opacity: 1; }
          }
        }
      `}</style>

      {/* Full-viewport stage */}
      <div
        data-testid="auth-login-container"
        className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12"
        style={{
          /*
           * Deep-dark background: #09090b is zinc-950, which reads as true
           * near-black without the greenish cast of pure #000. It's the same
           * tone Vercel and Linear use for their dark surfaces.
           */
          background: "#09090b",
        }}
      >
        {/* --- Decorative layers (aria-hidden) -------------------------------- */}

        {/* Noise grain — composited at overlay blend mode for surface richness */}
        <NoiseLayer />

        {/* Subtle engineering grid — reinforces "precision tool" personality */}
        <GridLines />

        {/*
         * Accent orb — a large radial gradient bloom positioned behind the card.
         * Color cascades: tries --color-primary-500 (generated app token), then
         * falls back to --primary-500 (alias used in some builds), then to a
         * default indigo that reads well on dark surfaces.
         *
         * The orb is position: absolute with left/top 50% and transform to centre
         * it independent of viewport size. Its size (800px) ensures it bleeds
         * edge-to-edge on mobile without reflow.
         */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            top: "50%",
            left: "50%",
            width: 800,
            height: 800,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at center, var(--color-primary-500, var(--primary-500, #6366f1)) 0%, transparent 65%)",
            opacity: 0.12,
            filter: "blur(1px)",
            animation: "orbFloat 12s ease-in-out infinite",
            transform: "translate(-50%, -50%)",
            willChange: "transform",
          }}
        />

        {/* Secondary orb — offset bottom-right, complementary secondary hue */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            top: "70%",
            left: "65%",
            width: 480,
            height: 480,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at center, var(--color-secondary-500, var(--secondary-500, #8b5cf6)) 0%, transparent 65%)",
            opacity: 0.07,
            filter: "blur(2px)",
            animation: "orbFloat 16s ease-in-out 3s infinite reverse",
            transform: "translate(-50%, -50%)",
            willChange: "transform",
          }}
        />

        {/* --- Card ----------------------------------------------------------- */}
        <div
          className={cn(
            "relative z-10 w-full max-w-[420px]",
            "rounded-[28px]",
            /*
             * Glass surface — four layered rules:
             * 1. backdrop-blur: blurs everything behind the card.
             * 2. bg-white/[0.04]: tints the blurred content slightly white.
             * 3. border: hairline border using white at 8% opacity.
             * 4. shadow: deep drop shadow grounds the card in 3D space.
             *
             * The combination reads as glass-on-dark without looking like a
             * CSS tutorial — the key is keeping opacity values very low.
             */
            "backdrop-blur-2xl bg-white/[0.04]",
            "border border-white/[0.08]",
            "shadow-[0_24px_64px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.06)_inset]",
            "px-8 py-10 sm:px-10 sm:py-12"
          )}
          style={{
            animation: "cardEntrance 400ms cubic-bezier(0.22, 1, 0.36, 1) 80ms both",
          }}
        >
          {/*
           * Top inner highlight — a 1px horizontal line at the very top of the
           * card, slightly brighter than the border. Creates the illusion that
           * light is hitting the top edge of the glass panel.
           * Common in Raycast, Linear, and Vercel's glassmorphism systems.
           */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-[28px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 5%, rgba(255,255,255,0.18) 50%, transparent 95%)",
            }}
          />

          {/* Logo mark */}
          <div className="mb-8 flex justify-center">
            <div
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-2xl",
                "bg-white/[0.08] ring-1 ring-white/[0.12]",
                "shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
              )}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="rgba(255,255,255,0.85)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-8 space-y-2 text-center">
            <h1
              className="text-white"
              style={{
                fontSize: "clamp(1.5rem, 2.5vw + 0.75rem, 1.875rem)",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.15,
              }}
            >
              Welcome back
            </h1>
            <p className="text-[13.5px] leading-relaxed text-white/45">
              Sign in to continue to your workspace.
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div
              role="alert"
              data-testid="auth-login-error"
              className={cn(
                "mb-6 flex items-start gap-3 rounded-xl px-4 py-3",
                "border border-red-500/20 bg-red-500/10",
                "text-red-400"
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-[1px] h-4 w-4 shrink-0"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span className="text-[13px] leading-snug">{error}</span>
            </div>
          )}

          {/* Social buttons */}
          <div className="space-y-3">
            {SOCIAL_PROVIDERS.map((provider) => (
              <SocialButton
                key={provider.id}
                provider={provider}
                loading={loading}
                onClick={handleSocialSignIn}
              />
            ))}
          </div>

          {/* Divider */}
          <Divider />

          {/* Email fallback */}
          <EmailSection
            loading={loading}
            onSubmit={handleEmailSignIn}
            emailInputId={emailInputId}
          />

          {/* Legal footnote */}
          <p className="mt-8 text-center text-[11px] leading-relaxed text-white/25">
            By continuing, you agree to our{" "}
            <a
              href="/terms"
              className={cn(
                "underline underline-offset-2",
                "transition-colors duration-150 hover:text-white/50"
              )}
            >
              Terms of Service
            </a>{" "}
            and{" "}
            <a
              href="/privacy"
              className={cn(
                "underline underline-offset-2",
                "transition-colors duration-150 hover:text-white/50"
              )}
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </>
  );
}
