"use client";

import * as React from "react";
import {
  ShieldCheck,
  DeviceMobile,
  Envelope,
  QrCode,
  Key,
  ArrowsClockwise,
  CaretDown,
  Check,
  Warning,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type VerifyMethod = "authenticator" | "sms" | "email";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";

/* ------------------------------------------------------------------ */
/*  Method config                                                      */
/* ------------------------------------------------------------------ */

const METHOD_CONFIG: Record<VerifyMethod, { label: string; icon: React.ElementType; hint: string }> = {
  authenticator: { label: "Authenticator App", icon: QrCode, hint: "Open your authenticator app and enter the current code" },
  sms: { label: "SMS", icon: DeviceMobile, hint: "A code has been sent to your phone ending in **42" },
  email: { label: "Email", icon: Envelope, hint: "A code has been sent to s***@example.com" },
};

/* ------------------------------------------------------------------ */
/*  OTP input                                                          */
/* ------------------------------------------------------------------ */

function OtpInput({
  value,
  onChange,
  error,
  disabled,
}: {
  value: string[];
  onChange: (val: string[]) => void;
  error: boolean;
  disabled: boolean;
}) {
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (idx: number, char: string) => {
    if (disabled) return;
    if (!/^\d?$/.test(char)) return;
    const next = [...value];
    next[idx] = char;
    onChange(next);
    if (char && idx < 5) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key === "Backspace" && !value[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = [...value];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    onChange(next);
    const focusIdx = Math.min(pasted.length, 5);
    refs.current[focusIdx]?.focus();
  };

  return (
    <div className="flex gap-3 justify-center">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ""}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={i === 0 ? handlePaste : undefined}
          disabled={disabled}
          className={cn(
            "w-12 h-14 text-center text-xl font-semibold rounded-xl",
            "border-2 transition-all duration-200",
            "bg-white dark:bg-secondary-900",
            "text-secondary-900 dark:text-secondary-50",
            "focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-500 focus:ring-offset-1",
            "dark:focus:ring-offset-secondary-950",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error
              ? "border-red-400 dark:border-red-500"
              : "border-secondary-200 dark:border-secondary-700 focus:border-primary-400 dark:focus:border-primary-500"
          )}
          style={{ transitionTimingFunction: SPRING }}
          aria-label={`Digit ${i + 1}`}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function TfaVerify() {
  const [activeMethod, setActiveMethod] = React.useState<VerifyMethod>("authenticator");
  const [otp, setOtp] = React.useState<string[]>(Array(6).fill(""));
  const [backupMode, setBackupMode] = React.useState(false);
  const [backupCode, setBackupCode] = React.useState("");
  const [error, setError] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [cooldown, setCooldown] = React.useState(0);
  const [rememberDevice, setRememberDevice] = React.useState(false);
  const [showMethodPicker, setShowMethodPicker] = React.useState(false);
  const [verifying, setVerifying] = React.useState(false);
  const cooldownRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const config = METHOD_CONFIG[activeMethod];
  const MethodIcon = config.icon;

  const startCooldown = () => {
    setCooldown(30);
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownRef.current) clearInterval(cooldownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  React.useEffect(() => {
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, []);

  const handleVerify = () => {
    if (backupMode) {
      if (!backupCode.trim()) {
        setError(true);
        setErrorMessage("Please enter a backup code.");
        setTimeout(() => setError(false), 600);
        return;
      }
    } else {
      const code = otp.join("");
      if (code.length < 6) {
        setError(true);
        setErrorMessage("Please enter all 6 digits.");
        setTimeout(() => setError(false), 600);
        return;
      }
    }

    // Demo: simulate verification attempt
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      // Simulate failure for demo
      setError(true);
      setErrorMessage("Invalid verification code. Please try again.");
      setTimeout(() => setError(false), 600);
    }, 1200);
  };

  const handleResend = () => {
    if (cooldown > 0) return;
    startCooldown();
  };

  const switchMethod = (method: VerifyMethod) => {
    setActiveMethod(method);
    setShowMethodPicker(false);
    setOtp(Array(6).fill(""));
    setBackupMode(false);
    setError(false);
    setErrorMessage("");
  };

  return (
    <div
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 flex items-center justify-center p-6"
      data-testid="tfa-verify-page"
    >
      <div
        className={cn(
          "w-full max-w-md rounded-2xl",
          "border border-secondary-200 dark:border-secondary-800",
          "bg-white/80 dark:bg-secondary-900/80 backdrop-blur-xl",
          "shadow-xl shadow-secondary-200/40 dark:shadow-secondary-950/60",
          "p-6 md:p-8"
        )}
        style={{ animation: `fadeSlideIn 0.5s ${SPRING} both` }}
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div
            className={cn(
              "w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center",
              "bg-primary-100 dark:bg-primary-900/50"
            )}
            style={{ animation: `scaleIn 0.4s ${SPRING} 0.1s both` }}
          >
            <ShieldCheck size={28} weight="duotone" className="text-primary-600 dark:text-primary-400" />
          </div>
          <h1 className="text-xl font-semibold text-secondary-900 dark:text-secondary-50 mb-1">
            {backupMode ? "Enter Backup Code" : "Enter Verification Code"}
          </h1>

          {/* Method indicator */}
          {!backupMode && (
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-100 dark:bg-secondary-800 mt-2"
              style={{ animation: `fadeSlideIn 0.3s ${SPRING} 0.2s both` }}
            >
              <MethodIcon size={14} className="text-secondary-500 dark:text-secondary-400" />
              <span className="text-xs font-medium text-secondary-600 dark:text-secondary-300">
                {config.label}
              </span>
            </div>
          )}
        </div>

        {/* Hint */}
        <p className="text-center text-sm text-secondary-500 dark:text-secondary-400 mb-6">
          {backupMode
            ? "Enter one of your backup recovery codes"
            : config.hint}
        </p>

        {/* Input area */}
        <div className={cn("mb-4", error && "animate-[shake_0.4s_ease-in-out]")}>
          {backupMode ? (
            <input
              type="text"
              value={backupCode}
              onChange={(e) => { setBackupCode(e.target.value); setErrorMessage(""); }}
              placeholder="xxxx-xxxx"
              className={cn(
                "w-full px-4 py-3 text-center rounded-xl text-sm font-mono tracking-widest",
                "border-2 transition-all duration-200",
                "bg-white dark:bg-secondary-900",
                "text-secondary-900 dark:text-secondary-50",
                "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                "focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-500 focus:ring-offset-1",
                "dark:focus:ring-offset-secondary-950",
                error
                  ? "border-red-400 dark:border-red-500"
                  : "border-secondary-200 dark:border-secondary-700"
              )}
              style={{ transitionTimingFunction: SPRING }}
              autoFocus
              aria-label="Backup code"
            />
          ) : (
            <OtpInput value={otp} onChange={(v) => { setOtp(v); setErrorMessage(""); }} error={error} disabled={verifying} />
          )}
        </div>

        {/* Error message */}
        {errorMessage && (
          <div
            className="flex items-center justify-center gap-1.5 mb-4"
            style={{ animation: `fadeSlideIn 0.3s ${SPRING} both` }}
          >
            <Warning size={14} className="text-red-500 dark:text-red-400" />
            <p className="text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
          </div>
        )}

        {/* Remember device */}
        <label className="flex items-center gap-2 mb-5 cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              checked={rememberDevice}
              onChange={(e) => setRememberDevice(e.target.checked)}
              className="sr-only peer"
            />
            <div
              className={cn(
                "w-4 h-4 rounded border-2 transition-all duration-200",
                "border-secondary-300 dark:border-secondary-600",
                "peer-checked:bg-primary-600 peer-checked:border-primary-600",
                "dark:peer-checked:bg-primary-500 dark:peer-checked:border-primary-500",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-1",
                "flex items-center justify-center"
              )}
            >
              {rememberDevice && <Check size={10} weight="bold" className="text-white" />}
            </div>
          </div>
          <span className="text-sm text-secondary-600 dark:text-secondary-400 group-hover:text-secondary-800 dark:group-hover:text-secondary-200 transition-colors duration-150">
            Remember this device for 30 days
          </span>
        </label>

        {/* Verify button */}
        <button
          type="button"
          onClick={handleVerify}
          disabled={verifying}
          className={cn(
            "w-full px-4 py-2.5 rounded-xl text-sm font-medium mb-4",
            "bg-primary-600 text-white hover:bg-primary-700",
            "dark:bg-primary-500 dark:hover:bg-primary-600",
            "transition-all duration-200 active:scale-[0.98]",
            "shadow-sm shadow-primary-600/20 dark:shadow-primary-500/20",
            "disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2",
            "dark:focus-visible:ring-offset-secondary-950"
          )}
          style={{ transitionTimingFunction: SPRING }}
        >
          {verifying ? "Verifying..." : "Verify"}
        </button>

        {/* Actions row */}
        <div className="flex items-center justify-between">
          {/* Resend / Backup toggle */}
          <button
            type="button"
            onClick={() => {
              setBackupMode(!backupMode);
              setOtp(Array(6).fill(""));
              setBackupCode("");
              setErrorMessage("");
            }}
            className={cn(
              "text-sm font-medium transition-colors duration-200",
              "text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
            )}
          >
            {backupMode ? (
              <span className="inline-flex items-center gap-1">
                <Key size={14} />
                Use verification code
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Key size={14} />
                Use backup code
              </span>
            )}
          </button>

          {/* Resend code (only for SMS/email) */}
          {!backupMode && activeMethod !== "authenticator" && (
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0}
              className={cn(
                "text-sm font-medium transition-colors duration-200",
                cooldown > 0
                  ? "text-secondary-400 dark:text-secondary-500 cursor-not-allowed"
                  : "text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
              )}
            >
              <span className="inline-flex items-center gap-1">
                <ArrowsClockwise size={14} />
                {cooldown > 0 ? `Resend (${cooldown}s)` : "Resend code"}
              </span>
            </button>
          )}
        </div>

        {/* Try another method */}
        <div className="mt-4 pt-4 border-t border-secondary-200 dark:border-secondary-800">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMethodPicker(!showMethodPicker)}
              className={cn(
                "w-full text-center text-sm font-medium transition-colors duration-200",
                "text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300"
              )}
            >
              <span className="inline-flex items-center gap-1">
                Try another method
                <CaretDown size={12} className={cn("transition-transform duration-200", showMethodPicker && "rotate-180")} />
              </span>
            </button>

            {showMethodPicker && (
              <div
                className={cn(
                  "absolute left-0 right-0 mt-2 rounded-xl overflow-hidden",
                  "border border-secondary-200 dark:border-secondary-700",
                  "bg-white dark:bg-secondary-900",
                  "shadow-lg shadow-secondary-200/40 dark:shadow-secondary-950/60"
                )}
                style={{ animation: `fadeSlideIn 0.2s ${SPRING} both` }}
              >
                {(Object.entries(METHOD_CONFIG) as [VerifyMethod, typeof config][]).map(([key, cfg]) => {
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => switchMethod(key)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-colors duration-150",
                        "hover:bg-secondary-50 dark:hover:bg-secondary-800",
                        key === activeMethod && "bg-primary-50 dark:bg-primary-950/20"
                      )}
                    >
                      <Icon size={18} className="text-secondary-500 dark:text-secondary-400" />
                      <span className={cn(
                        "font-medium",
                        key === activeMethod
                          ? "text-primary-700 dark:text-primary-300"
                          : "text-secondary-700 dark:text-secondary-300"
                      )}>
                        {cfg.label}
                      </span>
                      {key === activeMethod && (
                        <Check size={14} className="ml-auto text-primary-600 dark:text-primary-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.6); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}

export default TfaVerify;
