"use client";

import * as React from "react";
import {
  Bell,
  BellRinging,
  Envelope,
  DeviceMobile,
  ChatCircle,
  Check,
  X,
  Clock,
  ShieldCheck,
  Warning,
  PaperPlaneTilt,
  SignOut,
  Plugs,
  CreditCard,
  Users,
  Gear,
  Megaphone,
  At,
  ChartBar,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ChannelKey = "email" | "push" | "sms" | "inApp";
type DeliverySchedule = "immediate" | "hourly" | "daily";
type VerifyStatus = "verified" | "unverified" | "pending";

interface NotifToggle {
  id: string;
  label: string;
  icon: React.ElementType;
  enabled: boolean;
}

interface ChannelConfig {
  key: ChannelKey;
  label: string;
  icon: React.ElementType;
  description: string;
  verified: VerifyStatus;
  contactValue: string;
  schedule: DeliverySchedule;
  notifications: NotifToggle[];
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.96)}100%{opacity:1;transform:scale(1)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
@keyframes toastIn{0%{opacity:0;transform:translateY(16px) scale(0.95)}100%{opacity:1;transform:translateY(0) scale(1)}}`;

const BASE_NOTIFS: Omit<NotifToggle, "enabled">[] = [
  { id: "new-message", label: "New Messages", icon: ChatCircle },
  { id: "mention", label: "Mentions", icon: At },
  { id: "team-invite", label: "Team Invitations", icon: Users },
  { id: "payment", label: "Payment Received", icon: CreditCard },
  { id: "invoice", label: "Invoice Generated", icon: CreditCard },
  { id: "system-alert", label: "System Alerts", icon: ShieldCheck },
  { id: "security", label: "Security Events", icon: ShieldCheck },
  { id: "maintenance", label: "Maintenance Windows", icon: Gear },
  { id: "product-updates", label: "Product Updates", icon: Megaphone },
  { id: "weekly-digest", label: "Weekly Digest", icon: ChartBar },
];

function makeNotifs(defaults: Record<string, boolean>): NotifToggle[] {
  return BASE_NOTIFS.map((n) => ({
    ...n,
    enabled: defaults[n.id] ?? true,
  }));
}

const INITIAL_CHANNELS: ChannelConfig[] = [
  {
    key: "email",
    label: "Email",
    icon: Envelope,
    description: "Receive notifications to your email inbox",
    verified: "verified",
    contactValue: "alex@example.com",
    schedule: "immediate",
    notifications: makeNotifs({ "product-updates": false }),
  },
  {
    key: "push",
    label: "Push",
    icon: Bell,
    description: "Browser and mobile push notifications",
    verified: "unverified",
    contactValue: "",
    schedule: "immediate",
    notifications: makeNotifs({ "weekly-digest": false, invoice: false, maintenance: false, "product-updates": false }),
  },
  {
    key: "sms",
    label: "SMS",
    icon: DeviceMobile,
    description: "Text message notifications to your phone",
    verified: "pending",
    contactValue: "+1 (555) 012-3456",
    schedule: "hourly",
    notifications: makeNotifs({
      "new-message": false, mention: false, "team-invite": false, invoice: false,
      maintenance: false, "product-updates": false, "weekly-digest": false,
    }),
  },
  {
    key: "inApp",
    label: "In-App",
    icon: ChatCircle,
    description: "Notifications within the application",
    verified: "verified",
    contactValue: "",
    schedule: "immediate",
    notifications: makeNotifs({}),
  },
];

const VERIFY_STYLES: Record<VerifyStatus, { label: string; bg: string; text: string; icon: React.ElementType }> = {
  verified: { label: "Verified", bg: "bg-primary-100 dark:bg-primary-900/40", text: "text-primary-600 dark:text-primary-400", icon: Check },
  unverified: { label: "Not enabled", bg: "bg-tertiary-100 dark:bg-tertiary-900/40", text: "text-tertiary-600 dark:text-tertiary-400", icon: Warning },
  pending: { label: "Pending", bg: "bg-secondary-100 dark:bg-secondary-800/40", text: "text-secondary-600 dark:text-secondary-400", icon: Clock },
};

/* ------------------------------------------------------------------ */
/*  Toggle                                                             */
/* ------------------------------------------------------------------ */

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        "relative h-5 w-9 rounded-full transition-all duration-300 shrink-0",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400",
        "active:scale-[0.95]",
        checked ? "bg-primary-500 dark:bg-primary-600" : "bg-secondary-200 dark:bg-secondary-700"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300",
          checked && "translate-x-4"
        )}
        style={{ transitionTimingFunction: SPRING }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Channel tab content                                                */
/* ------------------------------------------------------------------ */

function ChannelPanel({
  channel,
  onToggle,
  onSchedule,
  onTest,
}: {
  channel: ChannelConfig;
  onToggle: (notifId: string) => void;
  onSchedule: (schedule: DeliverySchedule) => void;
  onTest: () => void;
}) {
  const Icon = channel.icon;
  const verifyStyle = VERIFY_STYLES[channel.verified];
  const VerifyIcon = verifyStyle.icon;
  const enabledCount = channel.notifications.filter((n) => n.enabled).length;

  return (
    <div style={{ animation: `scaleIn 0.35s ${SPRING} both` }}>
      {/* Channel header card */}
      <div
        className={cn(
          "rounded-2xl border border-secondary-200/60 dark:border-secondary-700/50",
          "bg-white/70 dark:bg-secondary-900/50 backdrop-blur-xl",
          "shadow-[0_2px_16px_-4px] shadow-secondary-300/20 dark:shadow-secondary-950/30",
          "p-5 mb-4"
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/40">
              <Icon weight="duotone" className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-secondary-900 dark:text-secondary-100">
                  {channel.label}
                </h3>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                    verifyStyle.bg,
                    verifyStyle.text
                  )}
                >
                  <VerifyIcon weight="bold" className="h-3 w-3" />
                  {verifyStyle.label}
                </span>
              </div>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                {channel.description}
              </p>
              {channel.contactValue && (
                <p className="text-xs font-medium text-secondary-600 dark:text-secondary-300 mt-1">
                  {channel.contactValue}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-secondary-400 dark:text-secondary-500 tabular-nums">
              {enabledCount}/{channel.notifications.length} active
            </span>
          </div>
        </div>

        {/* Push browser permission */}
        {channel.key === "push" && channel.verified === "unverified" && (
          <div
            className={cn(
              "mt-4 rounded-xl border border-tertiary-200/50 dark:border-tertiary-800/50",
              "bg-tertiary-50/50 dark:bg-tertiary-950/30",
              "p-3 flex items-center justify-between gap-3"
            )}
          >
            <div className="flex items-center gap-2">
              <BellRinging weight="duotone" className="h-4 w-4 text-tertiary-500 dark:text-tertiary-400" />
              <span className="text-xs text-tertiary-700 dark:text-tertiary-300">
                Browser push notifications are not enabled
              </span>
            </div>
            <button
              type="button"
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium",
                "bg-tertiary-500 text-white hover:bg-tertiary-600",
                "dark:bg-tertiary-600 dark:hover:bg-tertiary-500",
                "transition-all duration-200 active:scale-[0.95]"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              Enable
            </button>
          </div>
        )}

        {/* Contact input for sms/email change */}
        {(channel.key === "sms" || channel.key === "email") && (
          <div className="mt-4 pt-4 border-t border-secondary-200/40 dark:border-secondary-700/30">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400">
                {channel.key === "email" ? "Email address" : "Phone number"}
              </span>
              <div className="flex gap-2">
                <input
                  type={channel.key === "email" ? "email" : "tel"}
                  defaultValue={channel.contactValue}
                  placeholder={channel.key === "email" ? "you@example.com" : "+1 (555) 000-0000"}
                  className={cn(
                    "flex-1 rounded-lg border border-secondary-200 dark:border-secondary-700",
                    "bg-white/60 dark:bg-secondary-800/60 backdrop-blur-sm",
                    "px-3 py-2 text-sm text-secondary-900 dark:text-secondary-100",
                    "placeholder:text-secondary-400 dark:placeholder:text-secondary-600",
                    "focus:outline-none focus:ring-2 focus:ring-primary-400/50",
                    "transition-all duration-200"
                  )}
                />
                {channel.verified !== "verified" && (
                  <button
                    type="button"
                    className={cn(
                      "rounded-lg px-3 py-2 text-xs font-medium",
                      "bg-primary-500 text-white hover:bg-primary-600",
                      "dark:bg-primary-600 dark:hover:bg-primary-500",
                      "transition-all duration-200 active:scale-[0.95]"
                    )}
                    style={{ transitionTimingFunction: SPRING }}
                  >
                    Verify
                  </button>
                )}
              </div>
            </label>
          </div>
        )}
      </div>

      {/* Delivery schedule */}
      <div
        className={cn(
          "rounded-2xl border border-secondary-200/60 dark:border-secondary-700/50",
          "bg-white/70 dark:bg-secondary-900/50 backdrop-blur-xl",
          "shadow-[0_2px_16px_-4px] shadow-secondary-300/20 dark:shadow-secondary-950/30",
          "p-5 mb-4"
        )}
      >
        <div className="flex items-center gap-2 mb-3">
          <Clock weight="duotone" className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
          <span className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">Delivery Schedule</span>
        </div>
        <div className="flex gap-2">
          {(["immediate", "hourly", "daily"] as DeliverySchedule[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSchedule(s)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200",
                "active:scale-[0.95]",
                channel.schedule === s
                  ? "bg-primary-500 text-white shadow-sm shadow-primary-500/25 dark:bg-primary-600"
                  : "bg-secondary-100 text-secondary-600 hover:bg-secondary-200 dark:bg-secondary-800 dark:text-secondary-300 dark:hover:bg-secondary-700"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              {s === "immediate" ? "Immediate" : s === "hourly" ? "Batched (Hourly)" : "Batched (Daily)"}
            </button>
          ))}
        </div>
      </div>

      {/* Notification toggles */}
      <div
        className={cn(
          "rounded-2xl border border-secondary-200/60 dark:border-secondary-700/50",
          "bg-white/70 dark:bg-secondary-900/50 backdrop-blur-xl",
          "shadow-[0_2px_16px_-4px] shadow-secondary-300/20 dark:shadow-secondary-950/30",
          "overflow-hidden mb-4"
        )}
      >
        <div className="px-5 py-3 border-b border-secondary-200/40 dark:border-secondary-700/30">
          <span className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">
            Notification Types
          </span>
        </div>
        {channel.notifications.map((n, i) => {
          const NIcon = n.icon;
          return (
            <div
              key={n.id}
              className={cn(
                "flex items-center justify-between px-5 py-3",
                "border-b border-secondary-100/40 dark:border-secondary-800/30 last:border-b-0",
                "hover:bg-primary-50/20 dark:hover:bg-primary-950/10",
                "transition-colors duration-200"
              )}
              style={{
                animation: `fadeInUp 0.3s ${SPRING} ${i * 0.03}s both`,
                transitionTimingFunction: SPRING,
              }}
            >
              <div className="flex items-center gap-3">
                <NIcon
                  weight="duotone"
                  className={cn(
                    "h-4 w-4 transition-colors duration-200",
                    n.enabled
                      ? "text-primary-500 dark:text-primary-400"
                      : "text-secondary-300 dark:text-secondary-600"
                  )}
                />
                <span className={cn(
                  "text-sm transition-colors duration-200",
                  n.enabled
                    ? "text-secondary-800 dark:text-secondary-200"
                    : "text-secondary-400 dark:text-secondary-500"
                )}>
                  {n.label}
                </span>
              </div>
              <Toggle checked={n.enabled} onChange={() => onToggle(n.id)} />
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onTest}
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium",
            "border border-secondary-200 dark:border-secondary-700",
            "bg-white/70 dark:bg-secondary-900/50 backdrop-blur-sm",
            "text-secondary-700 dark:text-secondary-300",
            "hover:bg-secondary-50 dark:hover:bg-secondary-800",
            "shadow-[0_1px_4px_-1px] shadow-secondary-300/20 dark:shadow-secondary-950/20",
            "transition-all duration-200 active:scale-[0.98]"
          )}
          style={{ transitionTimingFunction: SPRING }}
        >
          <PaperPlaneTilt weight="duotone" className="h-4 w-4" />
          Send Test Notification
        </button>
        <button
          type="button"
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium",
            "text-tertiary-500 dark:text-tertiary-400",
            "hover:text-tertiary-600 dark:hover:text-tertiary-300",
            "transition-colors duration-200"
          )}
        >
          <SignOut weight="bold" className="h-3.5 w-3.5" />
          Unsubscribe from all {channel.label}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function PrefsChannels() {
  const [channels, setChannels] = React.useState<ChannelConfig[]>(INITIAL_CHANNELS);
  const [activeTab, setActiveTab] = React.useState<ChannelKey>("email");
  const [toast, setToast] = React.useState<string | null>(null);

  const toggleNotif = (channelKey: ChannelKey, notifId: string) => {
    setChannels((chs) =>
      chs.map((ch) =>
        ch.key === channelKey
          ? {
              ...ch,
              notifications: ch.notifications.map((n) =>
                n.id === notifId ? { ...n, enabled: !n.enabled } : n
              ),
            }
          : ch
      )
    );
  };

  const changeSchedule = (channelKey: ChannelKey, schedule: DeliverySchedule) => {
    setChannels((chs) =>
      chs.map((ch) => (ch.key === channelKey ? { ...ch, schedule } : ch))
    );
  };

  const sendTest = (channelKey: ChannelKey) => {
    const ch = channels.find((c) => c.key === channelKey);
    if (!ch) return;
    setToast(`Test notification sent via ${ch.label}`);
    setTimeout(() => setToast(null), 3000);
  };

  const activeChannel = channels.find((ch) => ch.key === activeTab);

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-primary-50/30 to-secondary-50 dark:from-secondary-950 dark:via-primary-950/20 dark:to-secondary-950 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-2xl" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-50 tracking-tight">
            Notification Channels
          </h1>
          <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
            Manage each delivery channel and control what gets sent where.
          </p>
        </div>

        {/* Channel tabs */}
        <div
          className={cn(
            "flex gap-1 p-1 rounded-xl mb-6",
            "bg-secondary-100/80 dark:bg-secondary-800/60 backdrop-blur-sm",
            "border border-secondary-200/40 dark:border-secondary-700/30"
          )}
          style={{ animation: `fadeInUp 0.5s ${SPRING} 0.05s both` }}
        >
          {channels.map((ch) => {
            const TabIcon = ch.icon;
            const isActive = activeTab === ch.key;
            const enabledCount = ch.notifications.filter((n) => n.enabled).length;
            return (
              <button
                key={ch.key}
                type="button"
                onClick={() => setActiveTab(ch.key)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-medium",
                  "transition-all duration-300 active:scale-[0.98]",
                  isActive
                    ? "bg-white dark:bg-secondary-900 text-secondary-900 dark:text-secondary-100 shadow-sm shadow-secondary-300/20 dark:shadow-secondary-950/30"
                    : "text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <TabIcon weight={isActive ? "duotone" : "regular"} className="h-4 w-4" />
                <span className="hidden sm:inline">{ch.label}</span>
                <span
                  className={cn(
                    "text-[10px] rounded-full px-1.5 py-0.5 tabular-nums",
                    isActive
                      ? "bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400"
                      : "bg-secondary-200/60 dark:bg-secondary-700/60 text-secondary-400 dark:text-secondary-500"
                  )}
                >
                  {enabledCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active channel panel */}
        {activeChannel && (
          <ChannelPanel
            key={activeChannel.key}
            channel={activeChannel}
            onToggle={(notifId) => toggleNotif(activeChannel.key, notifId)}
            onSchedule={(schedule) => changeSchedule(activeChannel.key, schedule)}
            onTest={() => sendTest(activeChannel.key)}
          />
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={cn(
            "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
            "flex items-center gap-2 rounded-xl",
            "border border-primary-200/60 dark:border-primary-700/50",
            "bg-white/90 dark:bg-secondary-900/90 backdrop-blur-xl",
            "shadow-[0_8px_32px_-8px] shadow-primary-400/20 dark:shadow-primary-900/40",
            "px-4 py-3"
          )}
          style={{ animation: `toastIn 0.4s ${SPRING} both` }}
        >
          <Check weight="bold" className="h-4 w-4 text-primary-500 dark:text-primary-400" />
          <span className="text-sm font-medium text-secondary-700 dark:text-secondary-200">{toast}</span>
        </div>
      )}
    </div>
  );
}
