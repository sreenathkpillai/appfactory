"use client";

import * as React from "react";
import {
  Flag,
  Copy,
  Check,
  ToggleLeft,
  Users,
  Sliders,
  Lightning,
  Clock,
  ShieldWarning,
  Eye,
  Envelope,
  Hash,
  Globe,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Environment = "production" | "staging" | "development";

interface TargetingRule {
  id: string;
  type: "user" | "percentage" | "segment";
  value: string;
  enabled: boolean;
}

interface ActivityEntry {
  id: string;
  action: string;
  user: string;
  timestamp: string;
}

interface EnvOverride {
  env: Environment;
  enabled: boolean;
  percentage: number;
}

interface FlagDetail {
  id: string;
  name: string;
  key: string;
  description: string;
  defaultValue: boolean;
  created: string;
  modified: string;
  targeting: TargetingRule[];
  envOverrides: EnvOverride[];
  activity: ActivityEntry[];
  estimatedUsers: number;
  totalUsers: number;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 40;

const ENV_STYLES: Record<Environment, { bg: string; text: string; dot: string }> = {
  production: {
    bg: "bg-error-100 dark:bg-error-900/40",
    text: "text-error-700 dark:text-error-300",
    dot: "bg-error-500",
  },
  staging: {
    bg: "bg-warning-100 dark:bg-warning-900/40",
    text: "text-warning-700 dark:text-warning-300",
    dot: "bg-warning-500",
  },
  development: {
    bg: "bg-success-100 dark:bg-success-900/40",
    text: "text-success-700 dark:text-success-300",
    dot: "bg-success-500",
  },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_FLAG: FlagDetail = {
  id: "1",
  name: "New Checkout Flow",
  key: "new_checkout_flow",
  description: "Redesigned multi-step checkout with address validation and payment method selection. Improves conversion by reducing form abandonment.",
  defaultValue: true,
  created: "2026-03-12",
  modified: "2026-04-02",
  targeting: [
    { id: "t1", type: "user", value: "user-1234, user-5678, admin@acme.com", enabled: true },
    { id: "t2", type: "percentage", value: "35", enabled: true },
    { id: "t3", type: "segment", value: "beta-testers", enabled: false },
  ],
  envOverrides: [
    { env: "production", enabled: true, percentage: 35 },
    { env: "staging", enabled: true, percentage: 100 },
    { env: "development", enabled: true, percentage: 100 },
  ],
  activity: [
    { id: "a1", action: "Percentage changed from 25% to 35%", user: "Sarah Chen", timestamp: "2026-04-02 14:30" },
    { id: "a2", action: "User targeting rule added", user: "Mike Torres", timestamp: "2026-04-01 09:15" },
    { id: "a3", action: "Enabled in production", user: "Sarah Chen", timestamp: "2026-03-28 11:00" },
    { id: "a4", action: "Flag created", user: "Alex Kim", timestamp: "2026-03-12 16:45" },
  ],
  estimatedUsers: 12400,
  totalUsers: 35000,
};

/* ------------------------------------------------------------------ */
/*  Toggle                                                             */
/* ------------------------------------------------------------------ */

function Toggle({
  checked,
  onChange,
  size = "md",
}: {
  checked: boolean;
  onChange: () => void;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "h-5 w-9" : "h-6 w-11";
  const knob = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const translate = size === "sm" ? "translate-x-4" : "translate-x-5";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
        dim,
        checked ? "bg-success-500 dark:bg-success-600" : "bg-secondary-300 dark:bg-secondary-600"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      <span
        className={cn(
          "pointer-events-none inline-block rounded-full bg-white shadow-lg transform transition-transform duration-200",
          knob,
          checked ? translate : "translate-x-0"
        )}
        style={{ transitionTimingFunction: SPRING }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Copy button                                                        */
/* ------------------------------------------------------------------ */

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="rounded-md p-1 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:text-primary-400 dark:hover:bg-primary-900/30 transition-colors duration-150"
      title="Copy to clipboard"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-success-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Percentage slider                                                  */
/* ------------------------------------------------------------------ */

function Slider({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 h-1.5 rounded-full appearance-none bg-secondary-200 dark:bg-secondary-700 accent-primary-500"
      />
      <span className="text-sm font-medium tabular-nums text-secondary-700 dark:text-secondary-300 min-w-[40px] text-right">
        {value}%
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section wrapper                                                    */
/* ------------------------------------------------------------------ */

function Section({
  title,
  icon: Icon,
  children,
  delay,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-secondary-200 dark:border-secondary-800",
        "bg-white dark:bg-secondary-900",
        "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30"
      )}
      style={{
        animationDelay: `${delay}ms`,
        animationFillMode: "backwards",
      }}
    >
      <div className="flex items-center gap-2 border-b border-secondary-100 dark:border-secondary-800 px-5 py-3">
        <Icon className="h-4 w-4 text-secondary-400" />
        <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
          {title}
        </h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function FlagsDetail() {
  const [flag, setFlag] = React.useState(DEMO_FLAG);
  const [killSwitchConfirm, setKillSwitchConfirm] = React.useState(false);

  const toggleDefault = () => {
    setFlag((prev) => ({ ...prev, defaultValue: !prev.defaultValue }));
  };

  const toggleRule = (ruleId: string) => {
    setFlag((prev) => ({
      ...prev,
      targeting: prev.targeting.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const updateEnvOverride = (env: Environment, updates: Partial<EnvOverride>) => {
    setFlag((prev) => ({
      ...prev,
      envOverrides: prev.envOverrides.map((o) =>
        o.env === env ? { ...o, ...updates } : o
      ),
    }));
  };

  const killSwitch = () => {
    setFlag((prev) => ({
      ...prev,
      defaultValue: false,
      envOverrides: prev.envOverrides.map((o) => ({ ...o, enabled: false })),
    }));
    setKillSwitchConfirm(false);
  };

  const userPct = flag.totalUsers > 0 ? Math.round((flag.estimatedUsers / flag.totalUsers) * 100) : 0;

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div
          className={cn(
            "rounded-xl border border-secondary-200 dark:border-secondary-800",
            "bg-white dark:bg-secondary-900 p-6",
            "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30"
          )}
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Flag weight="duotone" className="h-6 w-6 text-primary-500" />
                <h1 className="text-xl font-semibold tracking-tight text-secondary-900 dark:text-secondary-50">
                  {flag.name}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <code className="rounded-md bg-secondary-100 dark:bg-secondary-800 px-2 py-0.5 text-xs font-mono text-secondary-600 dark:text-secondary-400">
                  {flag.key}
                </code>
                <CopyButton text={flag.key} />
              </div>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 max-w-lg">
                {flag.description}
              </p>
            </div>
            <div className="text-right text-xs text-secondary-400 dark:text-secondary-500 space-y-1">
              <p>Created {flag.created}</p>
              <p>Modified {flag.modified}</p>
            </div>
          </div>
        </div>

        {/* Default value */}
        <Section title="Default Value" icon={ToggleLeft} delay={STAGGER_MS}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-900 dark:text-secondary-50">
                Global default
              </p>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                Used when no targeting rules match
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={cn(
                "text-xs font-medium",
                flag.defaultValue ? "text-success-600 dark:text-success-400" : "text-secondary-400"
              )}>
                {flag.defaultValue ? "ON" : "OFF"}
              </span>
              <Toggle checked={flag.defaultValue} onChange={toggleDefault} />
            </div>
          </div>
        </Section>

        {/* Targeting rules */}
        <Section title="Targeting Rules" icon={Sliders} delay={STAGGER_MS * 2}>
          <div className="space-y-4">
            {flag.targeting.map((rule) => {
              const icons: Record<string, React.ElementType> = {
                user: Envelope,
                percentage: Sliders,
                segment: Users,
              };
              const labels: Record<string, string> = {
                user: "User Targeting",
                percentage: "Percentage Rollout",
                segment: "Segment Targeting",
              };
              const RuleIcon = icons[rule.type];

              return (
                <div
                  key={rule.id}
                  className={cn(
                    "flex items-start gap-4 rounded-lg border p-4 transition-all duration-200",
                    rule.enabled
                      ? "border-primary-200 dark:border-primary-800/50 bg-primary-50/30 dark:bg-primary-900/10"
                      : "border-secondary-200 dark:border-secondary-800 bg-secondary-50 dark:bg-secondary-800/30"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  <RuleIcon className={cn(
                    "h-5 w-5 mt-0.5 shrink-0",
                    rule.enabled ? "text-primary-500" : "text-secondary-400"
                  )} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-secondary-900 dark:text-secondary-50">
                        {labels[rule.type]}
                      </p>
                      <Toggle checked={rule.enabled} onChange={() => toggleRule(rule.id)} size="sm" />
                    </div>
                    {rule.type === "user" && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {rule.value.split(", ").map((v) => (
                          <span
                            key={v}
                            className="inline-flex items-center gap-1 rounded-md bg-secondary-100 dark:bg-secondary-800 px-2 py-0.5 text-xs font-mono text-secondary-600 dark:text-secondary-400"
                          >
                            {v.includes("@") ? <Envelope className="h-3 w-3" /> : <Hash className="h-3 w-3" />}
                            {v}
                          </span>
                        ))}
                      </div>
                    )}
                    {rule.type === "percentage" && (
                      <div className="mt-2">
                        <Slider
                          value={Number(rule.value)}
                          onChange={(v) =>
                            setFlag((prev) => ({
                              ...prev,
                              targeting: prev.targeting.map((r) =>
                                r.id === rule.id ? { ...r, value: String(v) } : r
                              ),
                            }))
                          }
                        />
                      </div>
                    )}
                    {rule.type === "segment" && (
                      <div className="mt-2">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-tertiary-100 dark:bg-tertiary-900/40 px-2.5 py-1 text-xs font-medium text-tertiary-700 dark:text-tertiary-300">
                          <Users className="h-3.5 w-3.5" />
                          {rule.value}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        {/* Environment overrides */}
        <Section title="Environment Overrides" icon={Globe} delay={STAGGER_MS * 3}>
          <div className="space-y-3">
            {flag.envOverrides.map((ov) => (
              <div
                key={ov.env}
                className="flex items-center gap-4 rounded-lg border border-secondary-100 dark:border-secondary-800 p-3"
              >
                <div className="flex items-center gap-2 min-w-[120px]">
                  <span className={cn("h-2 w-2 rounded-full", ENV_STYLES[ov.env].dot)} />
                  <span className="text-sm font-medium text-secondary-900 dark:text-secondary-50 capitalize">
                    {ov.env}
                  </span>
                </div>
                <Toggle
                  checked={ov.enabled}
                  onChange={() => updateEnvOverride(ov.env, { enabled: !ov.enabled })}
                  size="sm"
                />
                <div className="flex-1">
                  <Slider
                    value={ov.percentage}
                    onChange={(v) => updateEnvOverride(ov.env, { percentage: v })}
                  />
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Activity log */}
        <Section title="Activity Log" icon={Clock} delay={STAGGER_MS * 4}>
          <div className="space-y-3">
            {flag.activity.map((entry, i) => (
              <div key={entry.id} className="flex items-start gap-3">
                <div className="relative mt-1.5">
                  <div className="h-2 w-2 rounded-full bg-primary-400 dark:bg-primary-500" />
                  {i < flag.activity.length - 1 && (
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-px h-6 bg-secondary-200 dark:bg-secondary-700" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-secondary-900 dark:text-secondary-100">
                    {entry.action}
                  </p>
                  <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                    {entry.user} &middot; {entry.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Preview & Kill switch */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Preview */}
          <div
            className={cn(
              "rounded-xl border border-secondary-200 dark:border-secondary-800",
              "bg-white dark:bg-secondary-900 p-5",
              "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30"
            )}
            style={{ animationDelay: `${STAGGER_MS * 5}ms`, animationFillMode: "backwards" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Eye className="h-4 w-4 text-secondary-400" />
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
                Who would see this?
              </h3>
            </div>
            <div className="text-center py-4">
              <p className="text-3xl font-bold tabular-nums text-primary-600 dark:text-primary-400">
                {flag.estimatedUsers.toLocaleString()}
              </p>
              <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1">
                of {flag.totalUsers.toLocaleString()} total users ({userPct}%)
              </p>
              <div className="mt-3 mx-auto max-w-[200px] h-2 rounded-full bg-secondary-200 dark:bg-secondary-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary-500 dark:bg-primary-400 transition-all duration-500"
                  style={{ width: `${userPct}%`, transitionTimingFunction: SPRING }}
                />
              </div>
            </div>
          </div>

          {/* Kill switch */}
          <div
            className={cn(
              "rounded-xl border",
              killSwitchConfirm
                ? "border-error-300 dark:border-error-800 bg-error-50 dark:bg-error-950/30"
                : "border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-900",
              "p-5 shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30",
              "transition-colors duration-200"
            )}
            style={{
              animationDelay: `${STAGGER_MS * 5}ms`,
              animationFillMode: "backwards",
              transitionTimingFunction: SPRING,
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <ShieldWarning className="h-4 w-4 text-error-500" />
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
                Kill Switch
              </h3>
            </div>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-4">
              Emergency disable across all environments. This action takes effect immediately.
            </p>
            {!killSwitchConfirm ? (
              <button
                onClick={() => setKillSwitchConfirm(true)}
                className={cn(
                  "w-full rounded-lg px-4 py-2.5 text-sm font-semibold",
                  "bg-error-600 text-white hover:bg-error-700",
                  "dark:bg-error-500 dark:hover:bg-error-600",
                  "shadow-sm shadow-error-600/20 dark:shadow-error-500/20",
                  "active:scale-[0.98] transition-all duration-150"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <Lightning weight="bold" className="inline h-4 w-4 mr-1.5 -mt-0.5" />
                Disable All Environments
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-medium text-error-700 dark:text-error-300">
                  Are you sure? This will disable the flag everywhere.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={killSwitch}
                    className={cn(
                      "flex-1 rounded-lg px-4 py-2 text-sm font-semibold",
                      "bg-error-600 text-white hover:bg-error-700",
                      "dark:bg-error-500 dark:hover:bg-error-600",
                      "active:scale-[0.98] transition-all duration-150"
                    )}
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setKillSwitchConfirm(false)}
                    className="flex-1 rounded-lg px-4 py-2 text-sm font-medium text-secondary-600 dark:text-secondary-400 border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors duration-150"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
