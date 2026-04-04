"use client";

import { useState, useCallback, type FormEvent } from "react";

interface AuthLoginProps {
  appName?: string;
  onSocialLogin?: (provider: "google" | "github" | "apple") => Promise<void>;
  onEmailSubmit?: (email: string) => Promise<void>;
  error?: string;
  loading?: boolean;
  loadingProvider?: string;
}

type Provider = "google" | "github" | "apple";

/* Brand-accurate inline SVG logos */

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function GitHubLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function AppleLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

function Spinner({ className }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className ?? ""}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function DotGrid() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-[0.03]" aria-hidden="true">
      <defs>
        <pattern id="dot-grid" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dot-grid)" />
    </svg>
  );
}

/* Spring-physics easing for all interactive elements */
const spring = { transitionTimingFunction: "cubic-bezier(0.175, 0.885, 0.32, 1.275)" };

const btnBase =
  "group relative flex h-11 w-full items-center justify-center gap-3 rounded-lg text-sm font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40";

export default function SocialOAuthLogin({
  appName = "App",
  onSocialLogin,
  onEmailSubmit,
  error,
  loading = false,
  loadingProvider,
}: AuthLoginProps) {
  const [email, setEmail] = useState("");
  const [activeProvider, setActiveProvider] = useState<Provider | "email" | null>(null);

  const isProviderLoading = (p: Provider) =>
    loading && (loadingProvider === p || activeProvider === p);
  const isAnyLoading = loading || activeProvider !== null;
  const isEmailLoading = loading && (loadingProvider === "email" || activeProvider === "email");
  const dimmed = (t: Provider | "email") =>
    isAnyLoading && activeProvider !== t && loadingProvider !== t;

  const handleSocial = useCallback(
    async (provider: Provider) => {
      if (isAnyLoading) return;
      setActiveProvider(provider);
      try { await onSocialLogin?.(provider); } catch { /* error via prop */ } finally { setActiveProvider(null); }
    },
    [onSocialLogin, isAnyLoading],
  );

  const handleEmail = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (isAnyLoading || !email.trim()) return;
      setActiveProvider("email");
      try { await onEmailSubmit?.(email.trim()); } catch { /* error via prop */ } finally { setActiveProvider(null); }
    },
    [onEmailSubmit, email, isAnyLoading],
  );

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-100 antialiased selection:bg-zinc-700">
      {/* Gradient mesh */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(63,63,70,0.35) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 100%, rgba(39,39,42,0.3) 0%, transparent 50%)",
        }}
      />
      <DotGrid />

      {/* Glass card */}
      <div
        className="relative z-10 w-full max-w-sm rounded-2xl border border-zinc-800/60 bg-zinc-900/70 p-8 shadow-2xl shadow-black/40 backdrop-blur-xl"
        style={{ boxShadow: "inset 0 1px 0 0 rgba(255,255,255,0.04), 0 24px 48px -12px rgba(0,0,0,0.5)" }}
      >
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-lg font-semibold tracking-tight text-zinc-50">{appName}</h1>
          <p className="mt-1.5 text-sm text-zinc-400">Sign in to continue</p>
        </div>

        {/* Error */}
        {error && (
          <div role="alert" className="mb-5 rounded-lg border border-red-900/40 bg-red-950/30 px-3.5 py-2.5 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Provider buttons */}
        <div data-testid="auth-login-form" className="flex flex-col gap-3">
          {/* Google */}
          <button
            type="button"
            data-testid="auth-login-google-btn"
            disabled={isAnyLoading && !isProviderLoading("google")}
            onClick={() => handleSocial("google")}
            className={`${btnBase} border border-neutral-300 bg-white text-zinc-800 hover:shadow-lg hover:shadow-black/10`}
            style={spring}
          >
            {isProviderLoading("google") ? <Spinner className="h-4.5 w-4.5 text-zinc-600" /> : <GoogleLogo className="h-4.5 w-4.5" />}
            <span className={dimmed("google") ? "opacity-50" : ""}>Continue with Google</span>
          </button>

          {/* GitHub */}
          <button
            type="button"
            data-testid="auth-login-github-btn"
            disabled={isAnyLoading && !isProviderLoading("github")}
            onClick={() => handleSocial("github")}
            className={`${btnBase} text-white hover:brightness-125`}
            style={{ backgroundColor: "#161b22", ...spring }}
          >
            {isProviderLoading("github") ? <Spinner className="h-4.5 w-4.5 text-zinc-300" /> : <GitHubLogo className="h-4.5 w-4.5" />}
            <span className={dimmed("github") ? "opacity-50" : ""}>Continue with GitHub</span>
          </button>

          {/* Apple */}
          <button
            type="button"
            data-testid="auth-login-apple-btn"
            disabled={isAnyLoading && !isProviderLoading("apple")}
            onClick={() => handleSocial("apple")}
            className={`${btnBase} text-white hover:brightness-110`}
            style={{ backgroundColor: "#000000", ...spring }}
          >
            {isProviderLoading("apple") ? <Spinner className="h-4.5 w-4.5 text-zinc-300" /> : <AppleLogo className="h-4.5 w-4.5" />}
            <span className={dimmed("apple") ? "opacity-50" : ""}>Continue with Apple</span>
          </button>

          {/* Divider */}
          <div className="my-1.5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-xs font-medium uppercase tracking-widest text-zinc-500">or</span>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          {/* Email magic link fallback */}
          <form onSubmit={handleEmail} className="flex flex-col gap-3">
            <label htmlFor="social-oauth-email" className="sr-only">Email address</label>
            <input
              id="social-oauth-email"
              data-testid="auth-login-email-input"
              type="email"
              required
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isAnyLoading && !isEmailLoading}
              className="h-11 w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors duration-150 hover:border-zinc-700 focus:border-zinc-600 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
            />
            <button
              type="submit"
              data-testid="auth-login-email-submit"
              disabled={isAnyLoading && !isEmailLoading}
              className={`${btnBase} border border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 hover:text-zinc-50`}
              style={spring}
            >
              {isEmailLoading && <Spinner className="h-4 w-4 text-zinc-400" />}
              Continue with email
            </button>
          </form>
        </div>

        {/* Terms */}
        <p className="mt-7 text-center text-xs leading-relaxed text-zinc-500">
          By continuing, you agree to our{" "}
          <button type="button" className="underline underline-offset-2 transition-colors duration-150 hover:text-zinc-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400">
            Terms of Service
          </button>{" "}
          and{" "}
          <button type="button" className="underline underline-offset-2 transition-colors duration-150 hover:text-zinc-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400">
            Privacy Policy
          </button>.
        </p>
      </div>
    </div>
  );
}
