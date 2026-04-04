"use client";

import { useState, useRef, useCallback, useEffect, type KeyboardEvent, type ClipboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EnvelopeSimple, PaperPlaneTilt, CheckCircle, ArrowLeft } from "@phosphor-icons/react";

interface AuthLoginProps {
  appName?: string;
  onEmailSubmit?: (email: string) => Promise<void>;
  onCodeSubmit?: (email: string, code: string) => Promise<void>;
  error?: string;
  loading?: boolean;
}

type Step = "email" | "code" | "success";
const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 30;
const spring = { type: "spring" as const, stiffness: 380, damping: 28 };
const springPop = { type: "spring" as const, stiffness: 500, damping: 22 };
const pageVariants = { enter: { opacity: 0, y: 16 }, center: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 } };
const linkCls = "underline underline-offset-2 hover:text-primary-600 dark:hover:text-primary-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 rounded";

const NoiseOverlay = () => (
  <svg className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-[0.035] dark:opacity-[0.06]">
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

/* ── OTP Input Row ─────────────────────────────────────────────────────── */
function OtpInput({ value, onChange, hasError, disabled }: {
  value: string[]; onChange: (v: string[]) => void; hasError: boolean; disabled: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focusAt = (i: number) => { if (i >= 0 && i < CODE_LENGTH) refs.current[i]?.focus(); };

  const handleChange = (i: number, digit: string) => {
    if (!/^\d?$/.test(digit)) return;
    const next = [...value]; next[i] = digit; onChange(next);
    if (digit && i < CODE_LENGTH - 1) focusAt(i + 1);
  };

  const handleKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!value[i] && i > 0) { const n = [...value]; n[i - 1] = ""; onChange(n); focusAt(i - 1); }
      else { const n = [...value]; n[i] = ""; onChange(n); }
    } else if (e.key === "ArrowLeft") focusAt(i - 1);
    else if (e.key === "ArrowRight") focusAt(i + 1);
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!pasted) return;
    const next = [...value];
    for (let i = 0; i < CODE_LENGTH; i++) next[i] = pasted[i] ?? "";
    onChange(next);
    focusAt(Math.min(pasted.length, CODE_LENGTH - 1));
  };

  const borderCls = hasError ? "border-red-400 dark:border-red-500" : "border-primary-200 dark:border-primary-700";
  return (
    <div className="flex justify-center gap-2.5">
      {Array.from({ length: CODE_LENGTH }).map((_, i) => (
        <motion.input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text" inputMode="numeric" maxLength={1} disabled={disabled}
          value={value[i] ?? ""}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={i === 0 ? handlePaste : undefined}
          animate={hasError ? { x: [0, -6, 6, -4, 4, 0] } : {}}
          transition={{ duration: 0.4 }}
          className={`w-12 h-14 rounded-lg border text-center text-2xl font-semibold bg-white dark:bg-primary-950/60 text-primary-900 dark:text-primary-100 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-amber-500/50 focus-visible:border-amber-500 disabled:opacity-50 disabled:cursor-not-allowed ${borderCls}`}
        />
      ))}
    </div>
  );
}

/* ── Error Message ─────────────────────────────────────────────────────── */
const ErrorMsg = ({ msg }: { msg: string }) => (
  <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-red-500 dark:text-red-400">
    {msg}
  </motion.p>
);

/* ── Main Component ────────────────────────────────────────────────────── */
export default function AuthLoginMagicLink({
  appName = "App", onEmailSubmit, onCodeSubmit, error, loading = false,
}: AuthLoginProps) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [countdown, setCountdown] = useState(0);
  const [localError, setLocalError] = useState("");
  const displayError = error ?? localError;

  useEffect(() => {
    if (countdown <= 0) return;
    const id = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  useEffect(() => {
    if (step !== "success") return;
    const id = setTimeout(() => { /* router.push in real app */ }, 1500);
    return () => clearTimeout(id);
  }, [step]);

  const handleEmailSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLocalError("Please enter a valid email address"); return;
    }
    try { await onEmailSubmit?.(email); setStep("code"); setCountdown(RESEND_COOLDOWN); }
    catch { setLocalError("Something went wrong. Please try again."); }
  }, [email, onEmailSubmit]);

  const handleCodeSubmit = useCallback(async () => {
    setLocalError("");
    const code = otp.join("");
    if (code.length < CODE_LENGTH) { setLocalError("Please enter the full 6-digit code"); return; }
    try { await onCodeSubmit?.(email, code); setStep("success"); }
    catch { setLocalError("Invalid code. Please try again."); }
  }, [otp, email, onCodeSubmit]);

  useEffect(() => {
    if (otp.every((d) => d !== "") && step === "code" && !loading) handleCodeSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp]);

  const handleResend = useCallback(async () => {
    if (countdown > 0) return;
    setLocalError("");
    try { await onEmailSubmit?.(email); setCountdown(RESEND_COOLDOWN); setOtp(Array(CODE_LENGTH).fill("")); }
    catch { setLocalError("Could not resend code. Please try again."); }
  }, [countdown, email, onEmailSubmit]);

  const goBack = () => { setStep("email"); setOtp(Array(CODE_LENGTH).fill("")); setLocalError(""); };

  return (
    <div data-testid="auth-login-form" className="relative flex min-h-screen items-center justify-center bg-amber-50/60 px-4 dark:bg-primary-950">
      <NoiseOverlay />
      <motion.div
        layout transition={spring}
        className="relative z-10 w-full max-w-md rounded-2xl border px-8 py-10 bg-white dark:bg-primary-900/80 border-primary-100 dark:border-primary-800 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
      >
        <AnimatePresence mode="wait">
          {/* ── Step 1: Email ── */}
          {step === "email" && (
            <motion.div key="email" variants={pageVariants} initial="enter" animate="center" exit="exit" transition={spring}>
              <h1 className="font-serif text-3xl font-medium tracking-tight text-primary-900 dark:text-primary-50">
                Sign in
              </h1>
              <p className="mt-2 text-sm text-primary-500 dark:text-primary-400">
                Enter your email and we&rsquo;ll send you a verification code
              </p>
              <form onSubmit={handleEmailSubmit} className="mt-8 space-y-5">
                <div className="relative">
                  <EnvelopeSimple weight="duotone" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-400 dark:text-primary-500" size={20} />
                  <input
                    type="email" placeholder="you@example.com" value={email}
                    onChange={(e) => setEmail(e.target.value)} disabled={loading}
                    className={`w-full rounded-lg border py-3 pl-11 pr-4 text-sm bg-white dark:bg-primary-950/40 text-primary-900 dark:text-primary-100 placeholder:text-primary-300 dark:placeholder:text-primary-600 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-amber-500/40 focus-visible:border-amber-500 disabled:opacity-50 ${displayError ? "border-red-300 dark:border-red-600" : "border-primary-200 dark:border-primary-700"}`}
                  />
                </div>
                {displayError && <ErrorMsg msg={displayError} />}
                <motion.button
                  type="submit" disabled={loading} whileTap={{ scale: 0.975 }} transition={springPop}
                  className="w-full rounded-lg py-3 text-sm font-medium bg-primary-900 text-white dark:bg-primary-100 dark:text-primary-900 hover:bg-primary-800 dark:hover:bg-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
                >
                  {loading ? "Sending..." : "Continue"}
                </motion.button>
              </form>
              <p className="mt-6 text-center text-xs text-primary-400 dark:text-primary-500">
                <button type="button" className={linkCls}>Sign in with password instead</button>
              </p>
            </motion.div>
          )}

          {/* ── Step 2: Code ── */}
          {step === "code" && (
            <motion.div key="code" variants={pageVariants} initial="enter" animate="center" exit="exit" transition={spring} className="text-center">
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30"
              >
                <PaperPlaneTilt weight="duotone" size={28} className="text-amber-600 dark:text-amber-400" />
              </motion.div>
              <h1 className="font-serif text-2xl font-medium tracking-tight text-primary-900 dark:text-primary-50">
                Check your email
              </h1>
              <p className="mt-2 text-sm text-primary-500 dark:text-primary-400">
                We sent a code to <span className="font-medium text-primary-700 dark:text-primary-300">{email}</span>
              </p>
              <div className="mt-8">
                <OtpInput value={otp} onChange={setOtp} hasError={Boolean(displayError)} disabled={loading} />
              </div>
              {displayError && <div className="mt-4"><ErrorMsg msg={displayError} /></div>}
              <div className="mt-6 space-y-3">
                <p className="text-xs text-primary-400 dark:text-primary-500">
                  {countdown > 0
                    ? <>Resend in {countdown}s</>
                    : <button type="button" onClick={handleResend} disabled={loading} className={linkCls}>Resend code</button>}
                </p>
                <button type="button" onClick={goBack} className={`inline-flex items-center gap-1.5 text-xs text-primary-400 dark:text-primary-500 ${linkCls}`}>
                  <ArrowLeft size={14} /> Use a different email
                </button>
              </div>
            </motion.div>
          )}

          {/* ── Step 3: Success ── */}
          {step === "success" && (
            <motion.div key="success" variants={pageVariants} initial="enter" animate="center" exit="exit" transition={spring} className="py-6 text-center">
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springPop}
                className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30"
              >
                <CheckCircle weight="duotone" size={32} className="text-emerald-600 dark:text-emerald-400" />
              </motion.div>
              <h1 className="font-serif text-2xl font-medium tracking-tight text-primary-900 dark:text-primary-50">
                You&rsquo;re in!
              </h1>
              <p className="mt-2 text-sm text-primary-500 dark:text-primary-400">Redirecting you to {appName}...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
