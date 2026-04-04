"use client";

import { useState, useId } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Design intent
// ---------------------------------------------------------------------------
//
// Luxe editorial — the hotel concierge desk, not the tech dashboard.
//
// Background:   warm parchment (#FAF8F4) with an SVG noise grain overlay that
//               adds depth without motion or performance cost.
// Card:         white with a 1px warm border, a refined box-shadow that uses a
//               sepia tone rather than the default neutral black, and generous
//               internal padding so nothing feels crowded.
// Typography:   a display serif stack (Georgia, "Times New Roman", serif) for
//               the heading; system-ui for body copy. The contrast between the
//               two families is the primary expressive move.
// Monogram:     a thin-ruled diamond lockup above the heading acts as a
//               wordmark placeholder and signals ceremony without being precious.
// Social btns:  sophisticated outline treatment — ink border, no fill, icon
//               at left. Hover reveals a whisper of warmth (sepia-tinted
//               background) rather than a color pop.
// Inputs:       label above, 1px warm border, no border-radius drama —
//               slightly rounded (6px) to feel precise rather than playful.
//               Focus state uses the primary-500 token as a colored border,
//               no outer ring, to keep the form serene.
// Submit:       filled with primary-500 but uses a restrained size-increase
//               on hover (scale 1.005) rather than a shimmer, keeping the
//               energy composed.
// Divider:      thin rule with "or" centered. No uppercase, no tracking.
//               The word is set in italic to feel editorial.
// Atmosphere:   a pair of radial gradients — warm amber at top-right,
//               dusty rose at bottom-left — at very low opacity so the
//               parchment base still reads as white/neutral paper.
//
// All colors except the grain SVG and the hardcoded parchment/card whites use
// CSS custom properties so the factory's color tokens are respected.
// prefers-reduced-motion: no animation is motion-critical; the only motion is
// the subtle transform on the submit button hover, guarded with motion-safe.

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-[18px] w-[18px] shrink-0"
      viewBox="0 0 24 24"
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

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-[18px] w-[18px] shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.51 11.51 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

// Inline spinner — matches the refined weight of the rest of the form
function Spinner() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="2.5"
        className="opacity-20"
      />
      <path
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        className="opacity-70"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Monogram lockup — decorative, aria-hidden
// ---------------------------------------------------------------------------
//
// A thin diamond shape drawn in SVG with a centered letterform.
// Acts as a ceremony marker above the heading. Replaced at generation
// time with the client's actual mark if desired.

function MonogramLockup() {
  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-3 select-none">
      {/* Diamond rule */}
      <svg viewBox="0 0 96 24" className="w-24 h-6" fill="none">
        {/* Left rule */}
        <line x1="0" y1="12" x2="38" y2="12" stroke="#C9B99A" strokeWidth="0.75" />
        {/* Diamond */}
        <polygon
          points="48,4 56,12 48,20 40,12"
          fill="none"
          stroke="#C9B99A"
          strokeWidth="0.75"
        />
        {/* Right rule */}
        <line x1="58" y1="12" x2="96" y2="12" stroke="#C9B99A" strokeWidth="0.75" />
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Background atmosphere — SVG grain + radial gradients
// ---------------------------------------------------------------------------
//
// The grain is a feTurbulence-based SVG data URI applied as a CSS background-image.
// It adds paper texture without any external file or animation overhead.
// The two radial gradients provide the warm/rose atmospheric depth.

function Atmosphere() {
  return (
    <>
      {/* Warm amber bloom — top right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(251,191,100,0.13) 0%, transparent 70%)",
        }}
      />
      {/* Dusty rose bloom — bottom left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 h-[400px] w-[400px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(219,170,150,0.11) 0%, transparent 68%)",
        }}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// LabeledInput — label above field, no floating label animation
// ---------------------------------------------------------------------------
//
// Intentionally calm. The label sits above as a small-caps category header.
// The input has a 1px warm-tone border that thickens to primary-500 on focus.
// No outer ring — keeps the form surface quiet.

interface LabeledInputProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  required?: boolean;
  placeholder?: string;
  "data-testid"?: string;
  hasError?: boolean;
}

function LabeledInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  autoComplete,
  required,
  placeholder,
  "data-testid": testId,
  hasError,
}: LabeledInputProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[11px] font-semibold uppercase tracking-[0.12em]"
        style={{ color: "#8C7A6B" }}
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required={required}
        placeholder={placeholder}
        aria-invalid={hasError}
        data-testid={testId}
        className={cn(
          // Geometry
          "w-full rounded-[6px] border px-3.5 py-2.5",
          // Text
          "text-sm leading-normal text-text-primary",
          "placeholder:text-[#C4B5A5]",
          // Transitions
          "outline-none transition-colors duration-150",
          // States
          hasError
            ? "border-error focus:border-error"
            : "focus:border-primary-500"
        )}
        style={
          hasError
            ? undefined
            : {
                // Warm 1px border matches parchment palette; focus replaces via class
                borderColor: "value" in { value } && value.length > 0
                  ? "#B8A898"
                  : "#D9CBBF",
              }
        }
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Root component
// ---------------------------------------------------------------------------

/**
 * HybridLogin — Luxe Editorial variant
 *
 * Full-page component. Owns its own background so it can be dropped into
 * any Next.js page file as a direct default export.
 *
 * Layout: centered single column, max-width 420px, generous vertical padding.
 * The card sits on a warm parchment surface with SVG noise grain and soft
 * radial atmosphere blooms.
 *
 * Auth flow:
 * - Social: signIn(provider, { callbackUrl }) — OAuth redirect, no return value
 * - Credentials: signIn("credentials", { redirect: false }) — check result.error,
 *   then push to /dashboard on success
 *
 * Loading state is per-action (tracks which button was clicked) so the UI
 * can show the right spinner without disabling the entire page.
 */
export default function HybridLogin() {
  const router = useRouter();
  const instanceId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<string | null>(null);

  const isLoading = loading !== null;

  // ---- Handlers ----

  async function handleCredentialSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isLoading) return;

    setError("");
    setLoading("credentials");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("The email or password you entered is incorrect.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  async function handleSocialSignIn(provider: "google" | "github") {
    if (isLoading) return;
    setError("");
    setLoading(provider);
    try {
      await signIn(provider, { callbackUrl: "/dashboard" });
      // OAuth redirects away — setLoading(null) is intentionally omitted;
      // the page will unmount on success.
    } catch {
      setError(`Could not connect to ${provider === "google" ? "Google" : "GitHub"}. Please try again.`);
      setLoading(null);
    }
  }

  const emailId = `${instanceId}-email`;
  const passwordId = `${instanceId}-password`;

  return (
    <>
      {/*
       * Full-viewport background.
       * The grain filter is applied directly on the root div via inline CSS so
       * this component is completely self-contained — no separate CSS file needed.
       * The SVG feTurbulence URI is tiny (~120 bytes encoded) and cached by the
       * browser after first paint.
       */}
      <div
        data-testid="auth-login-container"
        className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16"
        style={{
          // Warm parchment — deliberately NOT a CSS var so it reads as paper
          // regardless of the dark-mode token value. This variant is light-only.
          backgroundColor: "#FAF8F4",
          // SVG noise grain — adds paper texture at zero runtime cost
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
        }}
      >
        {/* Atmospheric bloom gradients */}
        <Atmosphere />

        {/* ---------------------------------------------------------------- */}
        {/* Card                                                             */}
        {/* ---------------------------------------------------------------- */}
        <div
          className="relative z-10 w-full max-w-[420px]"
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #E8DDD4",
            borderRadius: "4px",
            // Warm sepia shadow — reads as paper lift, not tech card
            boxShadow:
              "0 1px 3px rgba(120,90,60,0.06), 0 8px 32px rgba(120,90,60,0.08), 0 24px 64px rgba(120,90,60,0.05)",
            padding: "clamp(2rem, 6vw, 3rem)",
          }}
        >
          {/* ---- Monogram lockup ---- */}
          <div className="mb-6">
            <MonogramLockup />
          </div>

          {/* ---- Heading block ---- */}
          <div className="mb-8 text-center">
            <h1
              className="leading-tight text-text-primary"
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "clamp(1.5rem, 4vw, 1.875rem)",
                fontWeight: 400,
                letterSpacing: "-0.01em",
                lineHeight: 1.2,
              }}
            >
              Welcome back
            </h1>
            <p
              className="mt-2"
              style={{
                fontFamily: "system-ui, -apple-system, sans-serif",
                fontSize: "0.8125rem",
                color: "#9A8878",
                letterSpacing: "0.01em",
              }}
            >
              Sign in to continue to your account
            </p>
          </div>

          {/* ---- Error banner ---- */}
          {error && (
            <div
              role="alert"
              data-testid="auth-login-error"
              className="mb-6 flex items-start gap-2.5 rounded-[4px] px-4 py-3"
              style={{
                backgroundColor: "rgba(var(--color-error-rgb, 185,28,28), 0.04)",
                border: "1px solid rgba(var(--color-error-rgb, 185,28,28), 0.15)",
              }}
            >
              {/* Refined alert icon — thin stroke, not bold */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-0.5 h-4 w-4 shrink-0 text-error"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <p
                className="text-error leading-snug"
                style={{ fontSize: "0.8125rem" }}
              >
                {error}
              </p>
            </div>
          )}

          {/* ---- Social sign-in ---- */}
          <div className="space-y-2.5">
            {/* Google */}
            <button
              type="button"
              onClick={() => handleSocialSignIn("google")}
              disabled={isLoading}
              data-testid="auth-login-google-btn"
              className={cn(
                "group relative flex w-full items-center justify-center gap-3",
                "rounded-[4px] border px-4 py-2.5",
                "text-sm font-medium text-text-primary",
                "outline-none transition-all duration-200",
                "disabled:pointer-events-none disabled:opacity-50",
                "focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:ring-offset-1"
              )}
              style={{
                backgroundColor:
                  loading === "google" ? "#F9F5F0" : "#FDFBF8",
                borderColor: "#D9CBBF",
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    "#F5EFE8";
                  (e.currentTarget as HTMLButtonElement).style.borderColor =
                    "#C4B5A5";
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  "#FDFBF8";
                (e.currentTarget as HTMLButtonElement).style.borderColor =
                  "#D9CBBF";
              }}
            >
              {loading === "google" ? (
                <Spinner />
              ) : (
                <GoogleIcon />
              )}
              <span>
                {loading === "google" ? "Connecting\u2026" : "Continue with Google"}
              </span>
            </button>

            {/* GitHub */}
            <button
              type="button"
              onClick={() => handleSocialSignIn("github")}
              disabled={isLoading}
              data-testid="auth-login-github-btn"
              className={cn(
                "group relative flex w-full items-center justify-center gap-3",
                "rounded-[4px] border px-4 py-2.5",
                "text-sm font-medium text-text-primary",
                "outline-none transition-all duration-200",
                "disabled:pointer-events-none disabled:opacity-50",
                "focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:ring-offset-1"
              )}
              style={{
                backgroundColor:
                  loading === "github" ? "#F9F5F0" : "#FDFBF8",
                borderColor: "#D9CBBF",
                // GitHub icon inherits this color
                color: "#24292E",
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    "#F5EFE8";
                  (e.currentTarget as HTMLButtonElement).style.borderColor =
                    "#C4B5A5";
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  "#FDFBF8";
                (e.currentTarget as HTMLButtonElement).style.borderColor =
                  "#D9CBBF";
              }}
            >
              {loading === "github" ? (
                <Spinner />
              ) : (
                <GitHubIcon />
              )}
              <span>
                {loading === "github" ? "Connecting\u2026" : "Continue with GitHub"}
              </span>
            </button>
          </div>

          {/* ---- Divider ---- */}
          {/*
           * The word "or" is set in italic — a quiet typographic move that
           * signals a choice without feeling like a UI component.
           */}
          <div className="relative my-7 flex items-center gap-4">
            <div className="h-px flex-1" style={{ backgroundColor: "#E8DDD4" }} />
            <span
              className="shrink-0 select-none"
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontStyle: "italic",
                fontSize: "0.8125rem",
                color: "#B8A898",
              }}
            >
              or
            </span>
            <div className="h-px flex-1" style={{ backgroundColor: "#E8DDD4" }} />
          </div>

          {/* ---- Credentials form ---- */}
          <form
            onSubmit={handleCredentialSignIn}
            noValidate
            data-testid="auth-login-form"
            className="space-y-4"
          >
            <LabeledInput
              id={emailId}
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              required
              placeholder="you@example.com"
              data-testid="auth-login-email-input"
              hasError={!!error}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={passwordId}
                  className="block text-[11px] font-semibold uppercase tracking-[0.12em]"
                  style={{ color: "#8C7A6B" }}
                >
                  Password
                </label>
                <a
                  href="/forgot-password"
                  className="text-[11px] transition-colors duration-150 hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-500/50 rounded"
                  style={{ color: "#B8A898" }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.color =
                      "var(--color-primary-500, #6B7CF6)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.color = "#B8A898";
                  }}
                >
                  Forgot?
                </a>
              </div>
              <input
                id={passwordId}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                aria-invalid={!!error}
                data-testid="auth-login-password-input"
                className={cn(
                  "w-full rounded-[6px] border px-3.5 py-2.5",
                  "text-sm leading-normal text-text-primary",
                  "placeholder:text-[#C4B5A5]",
                  "outline-none transition-colors duration-150",
                  error ? "border-error focus:border-error" : "focus:border-primary-500"
                )}
                style={{ borderColor: error ? undefined : "#D9CBBF" }}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              data-testid="auth-login-submit"
              className={cn(
                "mt-1 w-full rounded-[4px] px-6 py-2.5",
                "text-sm font-semibold text-white",
                "bg-primary-500 hover:bg-primary-600",
                "outline-none transition-all duration-200",
                "disabled:pointer-events-none disabled:opacity-50",
                "focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
                // Composed hover — a gentle scale is enough; no shimmer
                "motion-safe:hover:scale-[1.005] active:scale-[0.998]"
              )}
            >
              {loading === "credentials" ? (
                <span className="flex items-center justify-center gap-2.5">
                  <Spinner />
                  Signing in&hellip;
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* ---- Footer ---- */}
          <div
            className="mt-8 border-t pt-6 text-center"
            style={{ borderColor: "#EDE5DC" }}
          >
            <p style={{ fontSize: "0.8125rem", color: "#9A8878" }}>
              No account?{" "}
              <a
                href="/register"
                className="font-semibold underline-offset-2 transition-colors duration-150 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-500/50 rounded"
                style={{ color: "var(--color-primary-600, #5B6CF0)" }}
              >
                Request access
              </a>
            </p>

            {/* Legal footnote */}
            <p
              className="mt-4 leading-relaxed"
              style={{ fontSize: "0.6875rem", color: "#B8A898" }}
            >
              By continuing, you agree to our{" "}
              <a
                href="/terms"
                className="underline underline-offset-2 hover:text-text-secondary transition-colors duration-150"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                className="underline underline-offset-2 hover:text-text-secondary transition-colors duration-150"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Small-print footer — below the card, part of the page atmosphere   */}
        {/* ------------------------------------------------------------------ */}
        <div
          className="absolute bottom-6 left-0 right-0 text-center"
          style={{ fontSize: "0.6875rem", color: "#C4B5A5" }}
          aria-hidden="true"
        >
          &copy; {new Date().getFullYear()} App Factory &mdash; All rights reserved
        </div>
      </div>

      {/*
       * Keyframe for the spinner — defined inline to keep the component
       * self-contained. Only activates when prefers-reduced-motion: no-preference.
       * Tailwind's `animate-spin` handles this via @keyframes spin already,
       * but we define it explicitly for environments that may not have Tailwind's
       * base layer loaded.
       */}
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-spin {
            animation: none;
            opacity: 0.5;
          }
        }
      `}</style>
    </>
  );
}
