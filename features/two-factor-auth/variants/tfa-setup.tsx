"use client";

import * as React from "react";
import {
  ShieldCheck,
  DeviceMobile,
  Envelope,
  Key,
  QrCode,
  Copy,
  Check,
  ArrowRight,
  ArrowLeft,
  DownloadSimple,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Method = "authenticator" | "sms" | "email";
type Step = "choose" | "configure" | "verify" | "backup" | "success";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 60;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const METHODS: { id: Method; label: string; description: string; icon: React.ElementType }[] = [
  { id: "authenticator", label: "Authenticator App", description: "Use Google Authenticator, Authy, or 1Password", icon: QrCode },
  { id: "sms", label: "SMS Message", description: "Receive a code via text message", icon: DeviceMobile },
  { id: "email", label: "Email", description: "Receive a code via your email address", icon: Envelope },
];

const DEMO_SECRET = "JBSWY3DPEHPK3PXP";

const DEMO_BACKUP_CODES = [
  "a4f2-8c91", "b7e3-2d5f", "c1a6-9e84", "d8b5-3f72",
  "e2c9-7a16", "f5d4-1b83", "g9e7-4c25", "h3f1-6d98",
];

/* ------------------------------------------------------------------ */
/*  Step indicator                                                     */
/* ------------------------------------------------------------------ */

const STEPS: { key: Step; label: string }[] = [
  { key: "choose", label: "Method" },
  { key: "configure", label: "Configure" },
  { key: "verify", label: "Verify" },
  { key: "backup", label: "Backup" },
];

function StepIndicator({ current }: { current: Step }) {
  const currentIdx = STEPS.findIndex((s) => s.key === current);
  return (
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((step, i) => (
        <React.Fragment key={step.key}>
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300",
                i < currentIdx
                  ? "bg-primary-600 dark:bg-primary-500 text-white"
                  : i === currentIdx
                    ? "bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300 ring-2 ring-primary-400 dark:ring-primary-500"
                    : "bg-secondary-100 dark:bg-secondary-800 text-secondary-400 dark:text-secondary-500"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              {i < currentIdx ? <Check size={14} weight="bold" /> : i + 1}
            </div>
            <span
              className={cn(
                "text-sm font-medium hidden sm:inline transition-colors duration-200",
                i <= currentIdx
                  ? "text-secondary-800 dark:text-secondary-200"
                  : "text-secondary-400 dark:text-secondary-500"
              )}
            >
              {step.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={cn(
                "flex-1 h-px transition-colors duration-300",
                i < currentIdx
                  ? "bg-primary-400 dark:bg-primary-600"
                  : "bg-secondary-200 dark:bg-secondary-700"
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  OTP input                                                          */
/* ------------------------------------------------------------------ */

function OtpInput({
  value,
  onChange,
  error,
}: {
  value: string[];
  onChange: (val: string[]) => void;
  error: boolean;
}) {
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (idx: number, char: string) => {
    if (!/^\d?$/.test(char)) return;
    const next = [...value];
    next[idx] = char;
    onChange(next);
    if (char && idx < 5) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !value[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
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
          className={cn(
            "w-12 h-14 text-center text-xl font-semibold rounded-xl",
            "border-2 transition-all duration-200",
            "bg-white dark:bg-secondary-900",
            "text-secondary-900 dark:text-secondary-50",
            "focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-500 focus:ring-offset-1",
            "dark:focus:ring-offset-secondary-950",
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

function TfaSetup() {
  const [step, setStep] = React.useState<Step>("choose");
  const [method, setMethod] = React.useState<Method | null>(null);
  const [otp, setOtp] = React.useState<string[]>(Array(6).fill(""));
  const [otpError, setOtpError] = React.useState(false);
  const [copied, setCopied] = React.useState<"key" | "codes" | null>(null);
  const [verified, setVerified] = React.useState(false);

  const handleCopy = (text: string, type: "key" | "codes") => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleVerify = () => {
    const code = otp.join("");
    if (code.length < 6) {
      setOtpError(true);
      setTimeout(() => setOtpError(false), 600);
      return;
    }
    // Demo: accept any 6-digit code
    setVerified(true);
    setTimeout(() => setStep("backup"), 400);
  };

  const handleDownloadCodes = () => {
    const text = DEMO_BACKUP_CODES.join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "backup-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10"
      data-testid="tfa-setup-page"
    >
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-primary-100 dark:bg-primary-900/50">
            <ShieldCheck size={24} weight="duotone" className="text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-secondary-900 dark:text-secondary-50">
              Set Up Two-Factor Auth
            </h1>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">
              Add an extra layer of security to your account
            </p>
          </div>
        </div>

        {step !== "success" && <StepIndicator current={step} />}

        {/* Card wrapper */}
        <div
          className={cn(
            "rounded-2xl border border-secondary-200 dark:border-secondary-800",
            "bg-white/80 dark:bg-secondary-900/80 backdrop-blur-xl",
            "shadow-lg shadow-secondary-200/40 dark:shadow-secondary-950/60",
            "p-6 md:p-8"
          )}
          style={{ animation: `fadeSlideIn 0.5s ${SPRING} both` }}
        >
          {/* Step 1: Choose Method */}
          {step === "choose" && (
            <div>
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-50 mb-1">
                Choose a verification method
              </h2>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
                Select how you want to receive your verification codes
              </p>
              <div className="space-y-3">
                {METHODS.map((m, i) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { setMethod(m.id); setStep("configure"); }}
                      className={cn(
                        "w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left",
                        "transition-all duration-200",
                        "border-secondary-200 dark:border-secondary-700",
                        "hover:border-primary-300 dark:hover:border-primary-600",
                        "hover:bg-primary-50/50 dark:hover:bg-primary-950/20",
                        "active:scale-[0.98]",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                      )}
                      style={{
                        transitionTimingFunction: SPRING,
                        animation: `fadeSlideIn 0.4s ${SPRING} ${i * STAGGER_MS}ms both`,
                      }}
                    >
                      <div className="p-2.5 rounded-lg bg-primary-100 dark:bg-primary-900/50 shrink-0">
                        <Icon size={22} weight="duotone" className="text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="block text-sm font-semibold text-secondary-900 dark:text-secondary-50">
                          {m.label}
                        </span>
                        <span className="block text-xs text-secondary-500 dark:text-secondary-400">
                          {m.description}
                        </span>
                      </div>
                      <ArrowRight size={18} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Configure */}
          {step === "configure" && method === "authenticator" && (
            <div>
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-50 mb-1">
                Scan QR Code
              </h2>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
                Scan this code with your authenticator app
              </p>

              {/* QR placeholder */}
              <div className="flex justify-center mb-6">
                <div
                  className={cn(
                    "w-48 h-48 rounded-xl",
                    "bg-secondary-100 dark:bg-secondary-800",
                    "border-2 border-dashed border-secondary-300 dark:border-secondary-600",
                    "flex items-center justify-center"
                  )}
                >
                  <QrCode size={64} weight="duotone" className="text-secondary-400 dark:text-secondary-500" />
                </div>
              </div>

              {/* Manual key */}
              <div className="mb-6">
                <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2 uppercase tracking-wider">
                  Or enter this key manually
                </p>
                <div
                  className={cn(
                    "flex items-center gap-2 p-3 rounded-lg",
                    "bg-secondary-50 dark:bg-secondary-800/60",
                    "border border-secondary-200 dark:border-secondary-700"
                  )}
                >
                  <code className="flex-1 text-sm font-mono tracking-widest text-secondary-800 dark:text-secondary-200">
                    {DEMO_SECRET}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy(DEMO_SECRET, "key")}
                    className={cn(
                      "p-1.5 rounded-md transition-all duration-200",
                      "hover:bg-secondary-200 dark:hover:bg-secondary-700",
                      "text-secondary-500 dark:text-secondary-400",
                      "active:scale-[0.98]"
                    )}
                    style={{ transitionTimingFunction: SPRING }}
                    aria-label="Copy secret key"
                  >
                    {copied === "key" ? (
                      <Check size={16} className="text-green-600 dark:text-green-400" />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep("choose")}
                  className={cn(
                    "px-4 py-2.5 rounded-lg text-sm font-medium",
                    "text-secondary-600 dark:text-secondary-400",
                    "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                    "transition-all duration-200 active:scale-[0.98]"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  <ArrowLeft size={16} className="inline mr-1.5 -mt-0.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep("verify")}
                  className={cn(
                    "flex-1 px-4 py-2.5 rounded-lg text-sm font-medium",
                    "bg-primary-600 text-white hover:bg-primary-700",
                    "dark:bg-primary-500 dark:hover:bg-primary-600",
                    "transition-all duration-200 active:scale-[0.98]",
                    "shadow-sm shadow-primary-600/20 dark:shadow-primary-500/20"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  Continue
                  <ArrowRight size={16} className="inline ml-1.5 -mt-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Configure (SMS / Email) */}
          {step === "configure" && method && method !== "authenticator" && (
            <div>
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-50 mb-1">
                {method === "sms" ? "Verify Your Phone" : "Verify Your Email"}
              </h2>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
                {method === "sms"
                  ? "We'll send a verification code to your phone number"
                  : "We'll send a verification code to your email address"}
              </p>
              <div className="mb-6">
                <label
                  htmlFor="tfa-destination"
                  className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2"
                >
                  {method === "sms" ? "Phone number" : "Email address"}
                </label>
                <input
                  id="tfa-destination"
                  type={method === "sms" ? "tel" : "email"}
                  placeholder={method === "sms" ? "+1 (555) 000-0000" : "you@example.com"}
                  className={cn(
                    "w-full px-4 py-2.5 rounded-lg text-sm",
                    "bg-white dark:bg-secondary-800",
                    "border border-secondary-300 dark:border-secondary-600",
                    "text-secondary-900 dark:text-secondary-50",
                    "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                    "focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-500",
                    "transition-all duration-200"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep("choose")}
                  className={cn(
                    "px-4 py-2.5 rounded-lg text-sm font-medium",
                    "text-secondary-600 dark:text-secondary-400",
                    "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                    "transition-all duration-200 active:scale-[0.98]"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  <ArrowLeft size={16} className="inline mr-1.5 -mt-0.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep("verify")}
                  className={cn(
                    "flex-1 px-4 py-2.5 rounded-lg text-sm font-medium",
                    "bg-primary-600 text-white hover:bg-primary-700",
                    "dark:bg-primary-500 dark:hover:bg-primary-600",
                    "transition-all duration-200 active:scale-[0.98]",
                    "shadow-sm shadow-primary-600/20 dark:shadow-primary-500/20"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  Send Code
                  <ArrowRight size={16} className="inline ml-1.5 -mt-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Verify */}
          {step === "verify" && (
            <div>
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-50 mb-1">
                Enter Verification Code
              </h2>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
                {method === "authenticator"
                  ? "Enter the 6-digit code from your authenticator app"
                  : method === "sms"
                    ? "Enter the code sent to your phone"
                    : "Enter the code sent to your email"}
              </p>

              <div className={cn("mb-6", otpError && "animate-[shake_0.4s_ease-in-out]")}>
                <OtpInput value={otp} onChange={setOtp} error={otpError} />
              </div>

              {otpError && (
                <p className="text-center text-sm text-red-600 dark:text-red-400 mb-4">
                  Invalid code. Please try again.
                </p>
              )}

              {verified && (
                <p className="text-center text-sm text-green-600 dark:text-green-400 mb-4 font-medium">
                  Code verified successfully!
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setStep("configure"); setOtp(Array(6).fill("")); setOtpError(false); }}
                  className={cn(
                    "px-4 py-2.5 rounded-lg text-sm font-medium",
                    "text-secondary-600 dark:text-secondary-400",
                    "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                    "transition-all duration-200 active:scale-[0.98]"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  <ArrowLeft size={16} className="inline mr-1.5 -mt-0.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleVerify}
                  className={cn(
                    "flex-1 px-4 py-2.5 rounded-lg text-sm font-medium",
                    "bg-primary-600 text-white hover:bg-primary-700",
                    "dark:bg-primary-500 dark:hover:bg-primary-600",
                    "transition-all duration-200 active:scale-[0.98]",
                    "shadow-sm shadow-primary-600/20 dark:shadow-primary-500/20"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  Verify Code
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Backup Codes */}
          {step === "backup" && (
            <div>
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-50 mb-1">
                Save Your Backup Codes
              </h2>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
                Store these codes in a safe place. Each code can only be used once.
              </p>

              <div
                className={cn(
                  "grid grid-cols-2 gap-2 p-4 rounded-xl mb-4",
                  "bg-secondary-50 dark:bg-secondary-800/60",
                  "border border-secondary-200 dark:border-secondary-700"
                )}
              >
                {DEMO_BACKUP_CODES.map((code, i) => (
                  <div
                    key={code}
                    className="px-3 py-2 rounded-lg bg-white dark:bg-secondary-800 text-center"
                    style={{ animation: `fadeSlideIn 0.3s ${SPRING} ${i * STAGGER_MS}ms both` }}
                  >
                    <code className="text-sm font-mono tracking-wider text-secondary-800 dark:text-secondary-200">
                      {code}
                    </code>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => handleCopy(DEMO_BACKUP_CODES.join("\n"), "codes")}
                  className={cn(
                    "flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium",
                    "border border-secondary-300 dark:border-secondary-600",
                    "text-secondary-700 dark:text-secondary-300",
                    "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                    "transition-all duration-200 active:scale-[0.98]"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  {copied === "codes" ? <Check size={16} /> : <Copy size={16} />}
                  {copied === "codes" ? "Copied" : "Copy All"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCodes}
                  className={cn(
                    "flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium",
                    "border border-secondary-300 dark:border-secondary-600",
                    "text-secondary-700 dark:text-secondary-300",
                    "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                    "transition-all duration-200 active:scale-[0.98]"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  <DownloadSimple size={16} />
                  Download
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep("success")}
                className={cn(
                  "w-full px-4 py-2.5 rounded-lg text-sm font-medium",
                  "bg-primary-600 text-white hover:bg-primary-700",
                  "dark:bg-primary-500 dark:hover:bg-primary-600",
                  "transition-all duration-200 active:scale-[0.98]",
                  "shadow-sm shadow-primary-600/20 dark:shadow-primary-500/20"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                I&apos;ve Saved My Codes
              </button>
            </div>
          )}

          {/* Success */}
          {step === "success" && (
            <div className="text-center py-6">
              <div
                className={cn(
                  "w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center",
                  "bg-green-100 dark:bg-green-900/40"
                )}
                style={{ animation: `scaleIn 0.5s ${SPRING} both` }}
              >
                <ShieldCheck size={32} weight="duotone" className="text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-xl font-semibold text-secondary-900 dark:text-secondary-50 mb-2">
                Two-Factor Auth Enabled
              </h2>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
                Your account is now protected with an additional layer of security.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep("choose");
                  setMethod(null);
                  setOtp(Array(6).fill(""));
                  setVerified(false);
                }}
                className={cn(
                  "px-6 py-2.5 rounded-lg text-sm font-medium",
                  "bg-primary-600 text-white hover:bg-primary-700",
                  "dark:bg-primary-500 dark:hover:bg-primary-600",
                  "transition-all duration-200 active:scale-[0.98]",
                  "shadow-sm shadow-primary-600/20 dark:shadow-primary-500/20"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                Done
              </button>
            </div>
          )}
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

export default TfaSetup;
