"use client";

import { useState, useId } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/**
 * Animated eye icon — toggles password visibility.
 * Uses currentColor so it inherits text-text-tertiary / text-primary-500.
 */
function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      {visible ? (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-6.5 0-10-8-10-8a18.45 18.45 0 015.06-5.94" />
          <path d="M9.9 4.24A9.12 9.12 0 0112 4c6.5 0 10 8 10 8a18.5 18.5 0 01-2.16 3.19" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </>
      )}
    </svg>
  );
}

/** Spinner shown inside the submit button during loading. */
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

/**
 * FloatingInput — label floats above the field when focused or filled.
 * Keeps the form compact while remaining fully accessible.
 */
interface FloatingInputProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  required?: boolean;
  "data-testid"?: string;
  rightSlot?: React.ReactNode;
  hasError?: boolean;
}

function FloatingInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  autoComplete,
  required,
  "data-testid": testId,
  rightSlot,
  hasError,
}: FloatingInputProps) {
  const [focused, setFocused] = useState(false);
  const isFloated = focused || value.length > 0;

  return (
    <div className="relative">
      {/* Track */}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoComplete={autoComplete}
        required={required}
        aria-label={label}
        aria-invalid={hasError}
        data-testid={testId}
        placeholder=""
        className={cn(
          // Geometry & spacing — extra top padding makes room for the floating label
          "peer w-full rounded-xl border px-4 pt-6 pb-2.5 text-sm leading-normal",
          // Colors via tokens
          "bg-surface text-text-primary",
          // Placeholder kept invisible — the floating label acts as placeholder
          "placeholder-transparent",
          // Focus ring — offset avoids clipping behind border-radius
          "outline-none transition-all duration-200",
          "focus:ring-2 focus:ring-primary-500/25 focus:ring-offset-0",
          // Border states
          hasError
            ? "border-error focus:border-error"
            : "border-border focus:border-primary-500",
          // Right-slot padding when toggle is present
          rightSlot && "pr-11"
        )}
      />

      {/* Floating label */}
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute left-4 select-none transition-all duration-200",
          isFloated
            ? "top-2 text-[10px] font-semibold uppercase tracking-widest"
            : "top-1/2 -translate-y-1/2 text-sm",
          // Color shift on float
          isFloated
            ? hasError
              ? "text-error"
              : "text-primary-500"
            : "text-text-tertiary"
        )}
      >
        {label}
      </label>

      {/* Optional right slot (password toggle) */}
      {rightSlot && (
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
          {rightSlot}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Decorative left panel
// ---------------------------------------------------------------------------

/** Subtle geometric dot-grid drawn in SVG — no external dependency. */
function DotGrid() {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full opacity-[0.07]"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="dot-grid"
          x="0"
          y="0"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.5" cy="1.5" r="1.5" fill="white" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dot-grid)" />
    </svg>
  );
}

/** Abstract diagonal rule lines that add depth without loudness. */
function DiagonalLines() {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full opacity-[0.04]"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="diag"
          x="0"
          y="0"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="40" stroke="white" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#diag)" />
    </svg>
  );
}

/** Three feature proof-points rendered in the left panel. */
const FEATURE_BULLETS = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    label: "Enterprise-grade security",
    detail: "JWT sessions, bcrypt hashing, and role-based access control out of the box.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    label: "Instant setup",
    detail: "From config to production in under a minute. No boilerplate required.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" />
      </svg>
    ),
    label: "Global by default",
    detail: "Edge-ready auth that performs at sub-50ms from any region.",
  },
];

// ---------------------------------------------------------------------------
// Root component
// ---------------------------------------------------------------------------

/**
 * EmailPasswordLogin — Split-composition variant
 *
 * Left panel: branded atmosphere with gradient, geometric texture, and feature proof-points.
 * Right panel: floating-label form with password toggle, loading state, and inline error.
 *
 * Design decisions:
 * - Split layout collapses to single-column (form only) below lg breakpoint.
 * - Floating labels eliminate the need for separate label elements in the visual rhythm,
 *   while preserving accessible <label> + htmlFor pairing.
 * - Password visibility toggle is implemented inline; no extra library.
 * - Submit button uses a shimmer sweep to signal interactivity without heavy animation.
 * - All colors resolve through CSS custom properties — no hardcoded hex values.
 * - `prefers-reduced-motion`: the shimmer and orb animations are CSS-transition-only
 *   and respect the reduced-motion media query via `motion-safe:` class guards.
 */
export default function EmailPasswordLogin() {
  const router = useRouter();
  const instanceId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const emailId = `${instanceId}-email`;
  const passwordId = `${instanceId}-password`;

  return (
    <div
      data-testid="auth-login-container"
      className="flex min-h-screen bg-background"
    >
      {/* ------------------------------------------------------------------ */}
      {/* Left panel — branding + atmosphere (desktop only)                  */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="relative hidden lg:flex lg:w-[52%] xl:w-[55%] flex-col overflow-hidden"
        style={{
          background:
            "linear-gradient(145deg, var(--primary-900) 0%, var(--primary-800) 35%, var(--primary-700) 65%, var(--secondary-800) 100%)",
        }}
      >
        {/* Texture layers */}
        <DotGrid />
        <DiagonalLines />

        {/* Atmospheric glow orbs — motion-safe so reduced-motion users get static */}
        <div
          className={cn(
            "absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full",
            "bg-primary-500/20 blur-[96px]",
            "motion-safe:animate-[float_8s_ease-in-out_infinite]"
          )}
        />
        <div
          className={cn(
            "absolute bottom-0 right-0 h-[360px] w-[360px] rounded-full",
            "bg-secondary-500/15 blur-[80px]",
            "motion-safe:animate-[float_10s_ease-in-out_2s_infinite_reverse]"
          )}
        />

        {/* Content */}
        <div className="relative z-10 flex h-full flex-col justify-between p-12 xl:p-16">
          {/* Logo mark */}
          <div>
            <div className="flex items-center gap-3">
              {/* Wordmark placeholder — replaced at generation time */}
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="text-lg font-semibold tracking-tight text-white/90">
                App Factory
              </span>
            </div>
          </div>

          {/* Hero copy */}
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
                Built for modern teams
              </p>
              <h2
                className="text-white"
                style={{
                  fontSize: "clamp(2rem, 3vw + 0.5rem, 3rem)",
                  lineHeight: 1.08,
                  letterSpacing: "-0.03em",
                  fontWeight: 700,
                }}
              >
                Your workspace,
                <br />
                <span
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(255,255,255,0.95), rgba(255,255,255,0.55))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  engineered to flow.
                </span>
              </h2>
            </div>

            {/* Feature bullets */}
            <ul className="space-y-5">
              {FEATURE_BULLETS.map((b) => (
                <li key={b.label} className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white/70 ring-1 ring-white/10">
                    {b.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white/90">
                      {b.label}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-white/45">
                      {b.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer rule */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <p className="text-xs text-white/25">
              &copy; {new Date().getFullYear()} App Factory
            </p>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Right panel — login form                                           */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 lg:px-12 xl:px-16">
        {/*
         * Card is intentionally NOT a glass overlay here — the right panel
         * needs the clean white/dark-surface treatment to contrast against
         * the atmospheric left. Glass would read as noisy against background.
         */}
        <div className="w-full max-w-[400px]">
          {/* Mobile-only logo */}
          <div className="mb-10 flex items-center gap-2.5 lg:hidden">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: "var(--primary-500)" }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-base font-semibold text-text-primary">
              App Factory
            </span>
          </div>

          {/* Heading block */}
          <div className="mb-8 space-y-1.5">
            <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-text-primary">
              Welcome back
            </h1>
            <p className="text-sm text-text-secondary">
              Sign in to continue to your workspace.
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div
              role="alert"
              data-testid="auth-login-error"
              className={cn(
                "mb-6 flex items-start gap-3 rounded-xl border px-4 py-3",
                "border-error/20 bg-error/5 text-error"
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
                className="mt-0.5 h-4 w-4 shrink-0"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span className="text-sm leading-snug">{error}</span>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            data-testid="auth-login-form"
            className="space-y-4"
          >
            {/* Email */}
            <FloatingInput
              id={emailId}
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              required
              data-testid="auth-login-email-input"
              hasError={!!error}
            />

            {/* Password */}
            <FloatingInput
              id={passwordId}
              label="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              required
              data-testid="auth-login-password-input"
              hasError={!!error}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={cn(
                    "rounded-md p-1 transition-colors duration-150",
                    "text-text-tertiary hover:text-text-secondary",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
                  )}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              }
            />

            {/* Forgot password — right-aligned, subtle */}
            <div className="flex justify-end">
              <a
                href="/forgot-password"
                className={cn(
                  "text-xs text-text-tertiary underline-offset-2",
                  "transition-colors duration-150 hover:text-primary-500 hover:underline",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 rounded"
                )}
              >
                Forgot your password?
              </a>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              data-testid="auth-login-submit"
              className={cn(
                // Full-width pill with gradient fill
                "group relative mt-2 w-full overflow-hidden rounded-xl",
                "px-6 py-3 text-sm font-semibold text-white",
                // Gradient from design system palette
                "bg-gradient-to-r from-primary-500 to-primary-600",
                // Elevation + depth
                "shadow-md shadow-primary-500/25",
                // Hover — shift gradient + deepen shadow
                "hover:from-primary-600 hover:to-primary-700",
                "hover:shadow-lg hover:shadow-primary-500/35",
                // Active press
                "active:scale-[0.985]",
                // Transitions
                "transition-all duration-200 ease-out",
                // Disabled
                "disabled:pointer-events-none disabled:opacity-60",
                // Focus ring
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2"
              )}
            >
              {/*
               * Shimmer sweep — a white gradient that translates across the button on hover.
               * aria-hidden so screen readers only hear the button label.
               * motion-safe guard respects prefers-reduced-motion.
               */}
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0",
                  "-translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent",
                  "motion-safe:transition-transform motion-safe:duration-500",
                  "motion-safe:group-hover:translate-x-full"
                )}
              />

              {loading ? (
                <span className="flex items-center justify-center gap-2.5">
                  <Spinner />
                  Signing in…
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Sign in
                  {/* Arrow nudge on hover */}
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

          {/* Divider */}
          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-text-tertiary">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Sign-up prompt */}
          <p className="text-center text-sm text-text-secondary">
            Don&rsquo;t have an account?{" "}
            <a
              href="/register"
              className={cn(
                "font-semibold text-primary-500 underline-offset-2",
                "transition-colors duration-150 hover:text-primary-600 hover:underline",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 rounded"
              )}
            >
              Create one free
            </a>
          </p>

          {/* Legal footnote — expected in B2B SaaS login flows */}
          <p className="mt-8 text-center text-[11px] leading-relaxed text-text-tertiary">
            By signing in, you agree to our{" "}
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

      {/*
       * Keyframes for the orb float animation.
       * Defined inline via a style tag to keep the component self-contained.
       * Only plays when `prefers-reduced-motion: no-preference`.
       */}
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes float {
            0%, 100% { transform: translateY(0px) scale(1); }
            33%       { transform: translateY(-20px) scale(1.03); }
            66%       { transform: translateY(10px) scale(0.98); }
          }
        }
      `}</style>
    </div>
  );
}
