"use client";

import * as React from "react";
import {
  EnvelopeSimple,
  Lock,
  Eye,
  EyeSlash,
  CheckCircle,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AuthLoginProps {
  appName?: string;
  onSubmit?: (email: string, password: string) => Promise<void>;
  error?: string;
  loading?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Design tokens & animation keyframes                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(5px)}60%{transform:translateX(-4px)}80%{transform:translateX(2px)}}
@keyframes pop{0%{transform:scale(0);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes drift{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(30px,-20px) scale(1.05)}66%{transform:translate(-20px,15px) scale(.97)}}`;

/* ------------------------------------------------------------------ */
/*  Shared class fragments                                             */
/* ------------------------------------------------------------------ */

const inputBase = [
  "w-full rounded-xl border py-2.5 text-sm outline-none",
  "bg-white dark:bg-primary-900/60 text-primary-900 dark:text-primary-50",
  "placeholder:text-primary-400 dark:placeholder:text-primary-500",
  `transition-all duration-200 [transition-timing-function:${SPRING}]`,
  "focus-visible:outline-none focus-visible:ring-2",
].join(" ");

const inputOk =
  "border-primary-200 dark:border-primary-700 focus:border-accent-400 dark:focus:border-accent-500 focus:ring-accent-200 dark:focus:ring-accent-800";
const inputErr =
  "border-error-400 dark:border-error-600 focus:ring-error-300 dark:focus:ring-error-700";

const labelCls =
  "block text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-1.5";
const linkCls =
  "font-medium text-accent-600 dark:text-accent-400 hover:text-accent-700 dark:hover:text-accent-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 rounded transition-colors duration-150";
const iconCls =
  "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-primary-400 dark:text-primary-500";

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AuthLoginEmailPassword({
  appName = "Welcome back",
  onSubmit,
  error: extError,
  loading: extLoading,
}: AuthLoginProps) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPw, setShowPw] = React.useState(false);
  const [remember, setRemember] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});
  const [shake, setShake] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  const loading = extLoading ?? busy;

  function validate() {
    const e: typeof errors = {};
    if (!email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "Enter a valid email address";
    if (!password) e.password = "Password is required";
    else if (password.length < 6)
      e.password = "Password must be at least 6 characters";
    setErrors(e);
    const bad = e.email ? "email" : e.password ? "password" : null;
    if (bad) {
      setShake(bad);
      setTimeout(() => setShake(null), 500);
    }
    return !Object.keys(e).length;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate() || loading) return;
    if (!onSubmit) return;
    setBusy(true);
    try {
      await onSubmit(email, password);
      setDone(true);
    } catch {
      /* parent controls error via props */
    } finally {
      setBusy(false);
    }
  }

  /* Success state ----------------------------------------------- */

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-50 dark:bg-primary-950">
        <style dangerouslySetInnerHTML={{ __html: KF }} />
        <div
          className="flex flex-col items-center gap-4"
          style={{ animation: `pop 0.5s ${SPRING} forwards` }}
        >
          <CheckCircle
            weight="fill"
            className="w-16 h-16 text-accent-500 dark:text-accent-400"
          />
          <p className="text-lg font-medium text-primary-800 dark:text-primary-100">
            Signed in successfully
          </p>
        </div>
      </div>
    );
  }

  /* Main render ------------------------------------------------- */

  return (
    <div className="min-h-screen grid lg:grid-cols-[2fr_3fr] bg-primary-50 dark:bg-primary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* ---- Brand panel (left 40%) ---- */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-primary-900 dark:bg-primary-900 p-10">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-1/4 -left-1/4 w-[60%] h-[60%] rounded-full bg-accent-500/20 dark:bg-accent-400/15 blur-3xl" style={{ animation: "drift 12s ease-in-out infinite" }} />
          <div className="absolute bottom-0 right-0 w-[50%] h-[50%] rounded-full bg-secondary-500/15 dark:bg-secondary-400/10 blur-3xl" style={{ animation: "drift 15s ease-in-out infinite reverse" }} />
        </div>
        {/* App mark */}
        <div className="relative z-10">
          <div className="w-10 h-10 rounded-xl bg-accent-500 dark:bg-accent-400 flex items-center justify-center">
            <span className="text-lg font-bold text-primary-950 font-[Geist,Outfit,system-ui]">
              {appName.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>

        {/* Tagline */}
        <div className="relative z-10 max-w-xs">
          <h2 className="text-2xl font-semibold tracking-tight text-primary-50 font-[Geist,Outfit,system-ui] leading-snug">
            Build faster.
            <br />
            Ship with confidence.
          </h2>
          <p className="mt-3 text-sm text-primary-300 dark:text-primary-400 leading-relaxed">
            Your workspace is ready. Sign in to pick up where you left off.
          </p>
        </div>
      </div>

      {/* ---- Form panel (right 60%) ---- */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm space-y-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50 font-[Geist,Outfit,system-ui]">{appName}</h1>
            <p className="mt-1.5 text-sm text-primary-500 dark:text-primary-400">Enter your credentials to continue</p>
          </div>

          {extError && (
            <div role="alert" className="rounded-lg border border-error-300 dark:border-error-700 bg-error-50 dark:bg-error-900/30 px-4 py-3 text-sm text-error-700 dark:text-error-300">{extError}</div>
          )}

          <form data-testid="auth-login-form" onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="auth-email" className={labelCls}>Email</label>
              <div className="relative" style={{ animation: shake === "email" ? "shake 0.4s ease" : "none" }}>
                <EnvelopeSimple weight="regular" className={iconCls} />
                <input
                  id="auth-email" type="email" autoComplete="email" required value={email}
                  onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((p) => ({ ...p, email: undefined })); }}
                  aria-describedby={errors.email ? "email-error" : undefined} aria-invalid={!!errors.email}
                  className={`${inputBase} pl-10 pr-4 ${errors.email ? inputErr : inputOk}`}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && <p id="email-error" className="mt-1.5 text-xs text-error-600 dark:text-error-400">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="auth-password" className={labelCls}>Password</label>
              <div className="relative" style={{ animation: shake === "password" ? "shake 0.4s ease" : "none" }}>
                <Lock weight="regular" className={iconCls} />
                <input
                  id="auth-password" type={showPw ? "text" : "password"} autoComplete="current-password" required value={password}
                  onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors((p) => ({ ...p, password: undefined })); }}
                  aria-describedby={errors.password ? "password-error" : undefined} aria-invalid={!!errors.password}
                  className={`${inputBase} pl-10 pr-11 ${errors.password ? inputErr : inputOk}`}
                  placeholder="Enter your password"
                />
                <button
                  type="button" onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-300 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 rounded"
                >
                  {showPw ? <EyeSlash weight="regular" className="w-4.5 h-4.5" /> : <Eye weight="regular" className="w-4.5 h-4.5" />}
                </button>
              </div>
              {errors.password && <p id="password-error" className="mt-1.5 text-xs text-error-600 dark:text-error-400">{errors.password}</p>}
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none group">
                <input
                  type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border border-primary-300 dark:border-primary-600 bg-white dark:bg-primary-800 text-accent-500 dark:text-accent-400 focus-visible:ring-2 focus-visible:ring-accent-300 dark:focus-visible:ring-accent-700 transition-colors duration-150"
                />
                <span className="text-xs text-primary-600 dark:text-primary-400 group-hover:text-primary-800 dark:group-hover:text-primary-200 transition-colors duration-150">Remember me</span>
              </label>
              <a href="/forgot-password" className={`text-xs ${linkCls}`}>Forgot password?</a>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              className={`relative w-full rounded-xl py-2.5 text-sm font-semibold tracking-wide overflow-hidden bg-accent-500 dark:bg-accent-500 text-white hover:bg-accent-600 dark:hover:bg-accent-400 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-300 dark:focus-visible:ring-accent-700 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950 transition-all duration-200 [transition-timing-function:${SPRING}]`}
            >
              {loading && (
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" style={{ backgroundSize: "200% 100%", animation: "shimmer 1.5s linear infinite" }} aria-hidden="true" />
              )}
              <span className="relative">{loading ? "Signing in\u2026" : "Sign in"}</span>
            </button>
          </form>

          <p className="text-center text-sm text-primary-500 dark:text-primary-400">
            Don&apos;t have an account?{" "}<a href="/signup" className={linkCls}>Sign up</a>
          </p>
        </div>
      </div>
    </div>
  );
}
