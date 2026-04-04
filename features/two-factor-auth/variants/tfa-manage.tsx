"use client";

import * as React from "react";
import {
  ShieldCheck,
  ShieldSlash,
  DeviceMobile,
  Envelope,
  QrCode,
  Key,
  Trash,
  Plus,
  ArrowsClockwise,
  Desktop,
  Globe,
  Warning,
  Lock,
  PencilSimple,
  Check,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface TfaMethod {
  id: string;
  type: "authenticator" | "sms" | "email";
  label: string;
  configuredDate: string;
}

interface TrustedDevice {
  id: string;
  name: string;
  browser: string;
  lastUsed: string;
  location: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 60;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const INITIAL_METHODS: TfaMethod[] = [
  { id: "1", type: "authenticator", label: "Google Authenticator", configuredDate: "2026-02-10" },
  { id: "2", type: "sms", label: "SMS (+1 ***-**42)", configuredDate: "2026-03-05" },
];

const INITIAL_DEVICES: TrustedDevice[] = [
  { id: "1", name: "MacBook Pro", browser: "Chrome 124", lastUsed: "2026-04-04", location: "New York, US" },
  { id: "2", name: "iPhone 16", browser: "Safari 19", lastUsed: "2026-04-03", location: "New York, US" },
  { id: "3", name: "Windows PC", browser: "Firefox 130", lastUsed: "2026-03-28", location: "Newark, US" },
];

const METHOD_ICONS: Record<TfaMethod["type"], React.ElementType> = {
  authenticator: QrCode,
  sms: DeviceMobile,
  email: Envelope,
};

/* ------------------------------------------------------------------ */
/*  Section wrapper                                                    */
/* ------------------------------------------------------------------ */

function Section({
  title,
  description,
  children,
  delay = 0,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-secondary-200 dark:border-secondary-800",
        "bg-white/80 dark:bg-secondary-900/80 backdrop-blur-xl",
        "shadow-sm shadow-secondary-200/40 dark:shadow-secondary-950/40",
        "p-5 md:p-6"
      )}
      style={{ animation: `fadeSlideIn 0.4s ${SPRING} ${delay}ms both` }}
    >
      <h2 className="text-base font-semibold text-secondary-900 dark:text-secondary-50 mb-0.5">
        {title}
      </h2>
      {description && (
        <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-4">
          {description}
        </p>
      )}
      {!description && <div className="mb-4" />}
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function TfaManage() {
  const [enabled, setEnabled] = React.useState(true);
  const [methods, setMethods] = React.useState(INITIAL_METHODS);
  const [devices, setDevices] = React.useState(INITIAL_DEVICES);
  const [removeConfirm, setRemoveConfirm] = React.useState<string | null>(null);
  const [deviceRemoveConfirm, setDeviceRemoveConfirm] = React.useState<string | null>(null);
  const [backupCodesRemaining, setBackupCodesRemaining] = React.useState(6);
  const [lastGenerated, setLastGenerated] = React.useState("2026-03-15");
  const [recoveryEmail, setRecoveryEmail] = React.useState("s***@example.com");
  const [editingEmail, setEditingEmail] = React.useState(false);
  const [emailDraft, setEmailDraft] = React.useState("");
  const [showDisableConfirm, setShowDisableConfirm] = React.useState(false);
  const [disablePassword, setDisablePassword] = React.useState("");

  const handleRemoveMethod = (id: string) => {
    if (removeConfirm === id) {
      setMethods((prev) => prev.filter((m) => m.id !== id));
      setRemoveConfirm(null);
    } else {
      setRemoveConfirm(id);
    }
  };

  const handleRemoveDevice = (id: string) => {
    if (deviceRemoveConfirm === id) {
      setDevices((prev) => prev.filter((d) => d.id !== id));
      setDeviceRemoveConfirm(null);
    } else {
      setDeviceRemoveConfirm(id);
    }
  };

  const handleRegenerateCodes = () => {
    setBackupCodesRemaining(8);
    setLastGenerated("2026-04-04");
  };

  const handleDisable = () => {
    if (!disablePassword.trim()) return;
    setEnabled(false);
    setShowDisableConfirm(false);
    setDisablePassword("");
  };

  return (
    <div
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10"
      data-testid="tfa-manage-page"
    >
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 rounded-xl bg-primary-100 dark:bg-primary-900/50">
            <ShieldCheck size={24} weight="duotone" className="text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-secondary-900 dark:text-secondary-50">
              Two-Factor Authentication
            </h1>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">
              Manage your account security settings
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Status toggle */}
          <Section title="2FA Status" delay={0}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "p-2 rounded-lg transition-colors duration-200",
                    enabled
                      ? "bg-green-100 dark:bg-green-900/40"
                      : "bg-secondary-100 dark:bg-secondary-800"
                  )}
                >
                  {enabled ? (
                    <ShieldCheck size={20} weight="duotone" className="text-green-600 dark:text-green-400" />
                  ) : (
                    <ShieldSlash size={20} weight="duotone" className="text-secondary-400 dark:text-secondary-500" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-secondary-900 dark:text-secondary-50">
                    {enabled ? "Two-factor authentication is enabled" : "Two-factor authentication is disabled"}
                  </p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400">
                    {enabled ? "Your account is protected with an additional security layer" : "Enable 2FA to add an extra layer of security"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => {
                  if (enabled) {
                    setShowDisableConfirm(true);
                  } else {
                    setEnabled(true);
                  }
                }}
                className={cn(
                  "relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2",
                  "dark:focus-visible:ring-offset-secondary-950",
                  enabled
                    ? "bg-primary-600 dark:bg-primary-500"
                    : "bg-secondary-300 dark:bg-secondary-600"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200",
                    "shadow-sm shadow-secondary-400/30",
                    enabled && "translate-x-5"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                />
              </button>
            </div>
          </Section>

          {/* Active methods */}
          <Section
            title="Verification Methods"
            description="Methods configured for two-factor verification"
            delay={STAGGER_MS}
          >
            <div className="space-y-2">
              {methods.map((m) => {
                const Icon = METHOD_ICONS[m.type];
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl",
                      "bg-secondary-50 dark:bg-secondary-800/40",
                      "border border-secondary-100 dark:border-secondary-800",
                      "transition-all duration-200"
                    )}
                  >
                    <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/50 shrink-0">
                      <Icon size={18} weight="duotone" className="text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-secondary-900 dark:text-secondary-50 truncate">
                        {m.label}
                      </p>
                      <p className="text-xs text-secondary-500 dark:text-secondary-400">
                        Configured {m.configuredDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMethod(m.id)}
                      onBlur={() => { if (removeConfirm === m.id) setRemoveConfirm(null); }}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                        "transition-all duration-200 active:scale-[0.98]",
                        removeConfirm === m.id
                          ? "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
                          : "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                      )}
                      style={{ transitionTimingFunction: SPRING }}
                      aria-label={removeConfirm === m.id ? "Confirm remove method" : `Remove ${m.label}`}
                    >
                      <Trash size={12} />
                      {removeConfirm === m.id ? "Confirm?" : "Remove"}
                    </button>
                  </div>
                );
              })}

              {methods.length === 0 && (
                <p className="text-sm text-secondary-400 dark:text-secondary-500 text-center py-4">
                  No verification methods configured.
                </p>
              )}
            </div>

            <button
              type="button"
              className={cn(
                "mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium",
                "border-2 border-dashed border-secondary-300 dark:border-secondary-600",
                "text-secondary-600 dark:text-secondary-400",
                "hover:border-primary-400 dark:hover:border-primary-500",
                "hover:text-primary-600 dark:hover:text-primary-400",
                "hover:bg-primary-50/50 dark:hover:bg-primary-950/20",
                "transition-all duration-200 active:scale-[0.98]"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              <Plus size={16} />
              Add New Method
            </button>
          </Section>

          {/* Backup codes */}
          <Section
            title="Backup Codes"
            description="One-time use codes for when you lose access to your verification method"
            delay={STAGGER_MS * 2}
          >
            <div
              className={cn(
                "flex items-center justify-between p-3 rounded-xl",
                "bg-secondary-50 dark:bg-secondary-800/40",
                "border border-secondary-100 dark:border-secondary-800"
              )}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-tertiary-100 dark:bg-tertiary-900/40 shrink-0">
                  <Key size={18} weight="duotone" className="text-tertiary-600 dark:text-tertiary-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-secondary-900 dark:text-secondary-50">
                    <span className="font-semibold">{backupCodesRemaining}</span> of 8 codes remaining
                  </p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400">
                    Last generated {lastGenerated}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRegenerateCodes}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                  "border border-secondary-300 dark:border-secondary-600",
                  "text-secondary-700 dark:text-secondary-300",
                  "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                  "transition-all duration-200 active:scale-[0.98]"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <ArrowsClockwise size={14} />
                Regenerate
              </button>
            </div>
            {backupCodesRemaining <= 2 && (
              <div
                className="flex items-center gap-2 mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50"
                style={{ animation: `fadeSlideIn 0.3s ${SPRING} both` }}
              >
                <Warning size={16} className="text-amber-600 dark:text-amber-400 shrink-0" />
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  You&apos;re running low on backup codes. Consider regenerating new ones.
                </p>
              </div>
            )}
          </Section>

          {/* Trusted devices */}
          <Section
            title="Trusted Devices"
            description="Devices that won't require 2FA verification"
            delay={STAGGER_MS * 3}
          >
            <div className="space-y-2">
              {devices.map((device) => (
                <div
                  key={device.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl",
                    "bg-secondary-50 dark:bg-secondary-800/40",
                    "border border-secondary-100 dark:border-secondary-800"
                  )}
                >
                  <div className="p-2 rounded-lg bg-secondary-100 dark:bg-secondary-800 shrink-0">
                    <Desktop size={18} className="text-secondary-500 dark:text-secondary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-900 dark:text-secondary-50">
                      {device.name}
                      <span className="ml-2 text-xs font-normal text-secondary-500 dark:text-secondary-400">
                        {device.browser}
                      </span>
                    </p>
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 flex items-center gap-2">
                      <span>Last used {device.lastUsed}</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Globe size={10} />
                        {device.location}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveDevice(device.id)}
                    onBlur={() => { if (deviceRemoveConfirm === device.id) setDeviceRemoveConfirm(null); }}
                    className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium",
                      "transition-all duration-200 active:scale-[0.98]",
                      deviceRemoveConfirm === device.id
                        ? "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
                        : "text-secondary-500 dark:text-secondary-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    )}
                    style={{ transitionTimingFunction: SPRING }}
                    aria-label={deviceRemoveConfirm === device.id ? "Confirm remove device" : `Remove ${device.name}`}
                  >
                    <X size={12} />
                    {deviceRemoveConfirm === device.id ? "Confirm?" : "Remove"}
                  </button>
                </div>
              ))}

              {devices.length === 0 && (
                <p className="text-sm text-secondary-400 dark:text-secondary-500 text-center py-4">
                  No trusted devices.
                </p>
              )}
            </div>
          </Section>

          {/* Recovery email */}
          <Section
            title="Recovery Email"
            description="Fallback email for account recovery"
            delay={STAGGER_MS * 4}
          >
            <div
              className={cn(
                "flex items-center justify-between p-3 rounded-xl",
                "bg-secondary-50 dark:bg-secondary-800/40",
                "border border-secondary-100 dark:border-secondary-800"
              )}
            >
              {editingEmail ? (
                <div className="flex items-center gap-2 flex-1">
                  <Envelope size={18} className="text-secondary-400 shrink-0" />
                  <input
                    type="email"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    placeholder="new-email@example.com"
                    className={cn(
                      "flex-1 px-3 py-1.5 rounded-lg text-sm",
                      "bg-white dark:bg-secondary-800",
                      "border border-secondary-300 dark:border-secondary-600",
                      "text-secondary-900 dark:text-secondary-50",
                      "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                      "focus:outline-none focus:ring-2 focus:ring-primary-400"
                    )}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && emailDraft.trim()) {
                        setRecoveryEmail(emailDraft);
                        setEditingEmail(false);
                      }
                      if (e.key === "Escape") setEditingEmail(false);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (emailDraft.trim()) {
                        setRecoveryEmail(emailDraft);
                        setEditingEmail(false);
                      }
                    }}
                    className="p-1.5 rounded-md text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/30"
                    aria-label="Save email"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingEmail(false)}
                    className="p-1.5 rounded-md text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800"
                    aria-label="Cancel editing"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <Envelope size={18} className="text-secondary-500 dark:text-secondary-400" />
                    <span className="text-sm text-secondary-800 dark:text-secondary-200">
                      {recoveryEmail}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setEditingEmail(true); setEmailDraft(""); }}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                      "text-secondary-600 dark:text-secondary-400",
                      "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                      "transition-all duration-200 active:scale-[0.98]"
                    )}
                    style={{ transitionTimingFunction: SPRING }}
                  >
                    <PencilSimple size={12} />
                    Change
                  </button>
                </>
              )}
            </div>
          </Section>

          {/* Danger zone */}
          <div
            className={cn(
              "rounded-2xl border-2 border-red-200 dark:border-red-900/50",
              "bg-white/80 dark:bg-secondary-900/80 backdrop-blur-xl",
              "shadow-sm shadow-red-100/40 dark:shadow-red-950/20",
              "p-5 md:p-6"
            )}
            style={{ animation: `fadeSlideIn 0.4s ${SPRING} ${STAGGER_MS * 5}ms both` }}
          >
            <h2 className="text-base font-semibold text-red-700 dark:text-red-400 mb-1">
              Danger Zone
            </h2>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-4">
              Disabling 2FA will remove all configured methods and trusted devices.
            </p>

            {showDisableConfirm ? (
              <div
                className={cn(
                  "p-4 rounded-xl",
                  "bg-red-50 dark:bg-red-950/20",
                  "border border-red-200 dark:border-red-800/50"
                )}
                style={{ animation: `fadeSlideIn 0.3s ${SPRING} both` }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Warning size={16} className="text-red-600 dark:text-red-400" />
                  <p className="text-sm font-medium text-red-700 dark:text-red-300">
                    Confirm by entering your password
                  </p>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
                    <input
                      type="password"
                      value={disablePassword}
                      onChange={(e) => setDisablePassword(e.target.value)}
                      placeholder="Enter password"
                      className={cn(
                        "w-full pl-9 pr-3 py-2 rounded-lg text-sm",
                        "bg-white dark:bg-secondary-800",
                        "border border-red-300 dark:border-red-700",
                        "text-secondary-900 dark:text-secondary-50",
                        "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                        "focus:outline-none focus:ring-2 focus:ring-red-400"
                      )}
                      autoFocus
                      onKeyDown={(e) => e.key === "Enter" && handleDisable()}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleDisable}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium",
                      "bg-red-600 text-white hover:bg-red-700",
                      "dark:bg-red-500 dark:hover:bg-red-600",
                      "transition-all duration-200 active:scale-[0.98]",
                      "shadow-sm shadow-red-600/20"
                    )}
                    style={{ transitionTimingFunction: SPRING }}
                  >
                    Disable
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowDisableConfirm(false); setDisablePassword(""); }}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium",
                      "text-secondary-600 dark:text-secondary-400",
                      "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                      "transition-all duration-200"
                    )}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowDisableConfirm(true)}
                disabled={!enabled}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium",
                  "border-2 border-red-300 dark:border-red-700",
                  "text-red-600 dark:text-red-400",
                  "hover:bg-red-50 dark:hover:bg-red-950/30",
                  "transition-all duration-200 active:scale-[0.98]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
                  "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <ShieldSlash size={18} />
                Disable Two-Factor Authentication
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default TfaManage;
