"use client";

import * as React from "react";
import {
  Bell,
  BellSlash,
  Envelope,
  DeviceMobile,
  ChatCircle,
  Megaphone,
  Clock,
  Check,
  X,
  CaretDown,
  CaretRight,
  Moon,
  CreditCard,
  Users,
  ShieldCheck,
  Gear,
  ChartBar,
  At,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface NotificationType {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
}

interface Category {
  id: string;
  label: string;
  icon: React.ElementType;
  types: NotificationType[];
}

type Channel = "email" | "push" | "sms" | "inApp";
type PreferenceMap = Record<string, Record<Channel, boolean>>;

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes togglePop{0%{transform:scale(0.8)}50%{transform:scale(1.1)}100%{transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

const CHANNELS: { key: Channel; label: string; icon: React.ElementType }[] = [
  { key: "email", label: "Email", icon: Envelope },
  { key: "push", label: "Push", icon: Bell },
  { key: "sms", label: "SMS", icon: DeviceMobile },
  { key: "inApp", label: "In-App", icon: ChatCircle },
];

const CATEGORIES: Category[] = [
  {
    id: "social",
    label: "Social",
    icon: Users,
    types: [
      { id: "new-message", label: "New Message", description: "When someone sends you a direct message", icon: ChatCircle },
      { id: "team-invite", label: "Team Invite", description: "Invitations to join a team or workspace", icon: Users },
      { id: "mention", label: "Mentions", description: "When someone mentions you in a conversation", icon: At },
    ],
  },
  {
    id: "billing",
    label: "Billing",
    icon: CreditCard,
    types: [
      { id: "payment-received", label: "Payment Received", description: "Confirmation of successful payments", icon: CreditCard },
      { id: "invoice-ready", label: "Invoice Ready", description: "New invoices available for download", icon: CreditCard },
    ],
  },
  {
    id: "system",
    label: "System",
    icon: Gear,
    types: [
      { id: "system-alert", label: "System Alert", description: "Critical system status notifications", icon: ShieldCheck },
      { id: "maintenance", label: "Maintenance Window", description: "Scheduled downtime and updates", icon: Gear },
      { id: "security", label: "Security Events", description: "Login attempts and password changes", icon: ShieldCheck },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    icon: Megaphone,
    types: [
      { id: "marketing-email", label: "Marketing Updates", description: "Product announcements and promotions", icon: Megaphone },
      { id: "weekly-digest", label: "Weekly Digest", description: "Summary of your activity and updates", icon: ChartBar },
    ],
  },
];

function buildDefaults(): PreferenceMap {
  const map: PreferenceMap = {};
  for (const cat of CATEGORIES) {
    for (const t of cat.types) {
      map[t.id] = { email: true, push: true, sms: false, inApp: true };
    }
  }
  return map;
}

/* ------------------------------------------------------------------ */
/*  Toggle component                                                   */
/* ------------------------------------------------------------------ */

function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative h-6 w-11 rounded-full transition-all duration-300",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2",
        "active:scale-[0.95]",
        checked
          ? "bg-primary-500 dark:bg-primary-600"
          : "bg-secondary-200 dark:bg-secondary-700",
        disabled && "opacity-40 cursor-not-allowed"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300",
          checked && "translate-x-5"
        )}
        style={{ transitionTimingFunction: SPRING }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Time picker                                                        */
/* ------------------------------------------------------------------ */

function TimePicker({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400">{label}</span>
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "rounded-lg border border-secondary-200 dark:border-secondary-700",
          "bg-white/60 dark:bg-secondary-800/60 backdrop-blur-sm",
          "px-3 py-1.5 text-sm text-secondary-900 dark:text-secondary-100",
          "focus:outline-none focus:ring-2 focus:ring-primary-400/50",
          "transition-all duration-200"
        )}
        style={{ transitionTimingFunction: SPRING }}
      />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function PrefsMatrix() {
  const [prefs, setPrefs] = React.useState<PreferenceMap>(buildDefaults);
  const [saved, setSaved] = React.useState<PreferenceMap>(buildDefaults);
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({});
  const [muteAll, setMuteAll] = React.useState(false);
  const [quietHours, setQuietHours] = React.useState(false);
  const [quietStart, setQuietStart] = React.useState("22:00");
  const [quietEnd, setQuietEnd] = React.useState("07:00");
  const [saving, setSaving] = React.useState(false);

  const hasChanges = JSON.stringify(prefs) !== JSON.stringify(saved);

  const togglePref = (typeId: string, channel: Channel) => {
    if (muteAll) return;
    setPrefs((p) => ({
      ...p,
      [typeId]: { ...p[typeId], [channel]: !p[typeId][channel] },
    }));
  };

  const toggleCategory = (catId: string) => {
    setCollapsed((c) => ({ ...c, [catId]: !c[catId] }));
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaved({ ...prefs });
      setSaving(false);
    }, 800);
  };

  const handleDiscard = () => {
    setPrefs({ ...saved });
  };

  const handleMuteAll = () => {
    setMuteAll((m) => !m);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-primary-50/30 to-secondary-50 dark:from-secondary-950 dark:via-primary-950/20 dark:to-secondary-950 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div
        className="mx-auto max-w-4xl"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-50 tracking-tight">
            Notification Preferences
          </h1>
          <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
            Choose how and when you want to be notified.
          </p>
        </div>

        {/* Mute All + Quiet Hours */}
        <div
          className={cn(
            "rounded-2xl border border-secondary-200/60 dark:border-secondary-700/50",
            "bg-white/70 dark:bg-secondary-900/50 backdrop-blur-xl",
            "shadow-[0_2px_16px_-4px] shadow-secondary-300/30 dark:shadow-secondary-950/40",
            "p-5 mb-6"
          )}
          style={{ animation: `fadeInUp 0.5s ${SPRING} 0.05s both` }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl",
                muteAll
                  ? "bg-tertiary-100 dark:bg-tertiary-900/40"
                  : "bg-primary-100 dark:bg-primary-900/40"
              )}>
                {muteAll ? (
                  <BellSlash weight="duotone" className="h-5 w-5 text-tertiary-600 dark:text-tertiary-400" />
                ) : (
                  <Bell weight="duotone" className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">
                  {muteAll ? "All Notifications Muted" : "Mute All Notifications"}
                </p>
                <p className="text-xs text-secondary-500 dark:text-secondary-400">
                  Silence everything across all channels
                </p>
              </div>
            </div>
            <Toggle checked={muteAll} onChange={handleMuteAll} />
          </div>

          <div className="mt-5 border-t border-secondary-200/50 dark:border-secondary-700/40 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-100 dark:bg-secondary-800/60">
                  <Moon weight="duotone" className="h-5 w-5 text-secondary-600 dark:text-secondary-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">Quiet Hours</p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400">
                    Pause notifications during specific hours
                  </p>
                </div>
              </div>
              <Toggle checked={quietHours} onChange={() => setQuietHours((q) => !q)} />
            </div>
            {quietHours && (
              <div
                className="mt-4 flex flex-wrap gap-4 pl-[52px]"
                style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}
              >
                <TimePicker label="Start" value={quietStart} onChange={setQuietStart} />
                <TimePicker label="End" value={quietEnd} onChange={setQuietEnd} />
              </div>
            )}
          </div>
        </div>

        {/* Matrix table */}
        <div
          className={cn(
            "rounded-2xl border border-secondary-200/60 dark:border-secondary-700/50",
            "bg-white/70 dark:bg-secondary-900/50 backdrop-blur-xl",
            "shadow-[0_2px_16px_-4px] shadow-secondary-300/30 dark:shadow-secondary-950/40",
            "overflow-hidden"
          )}
          style={{ animation: `fadeInUp 0.5s ${SPRING} 0.1s both` }}
        >
          {/* Column headers */}
          <div className="grid grid-cols-[1fr_repeat(4,64px)] sm:grid-cols-[1fr_repeat(4,80px)] items-center border-b border-secondary-200/50 dark:border-secondary-700/40 px-5 py-3">
            <span className="text-xs font-medium uppercase tracking-wider text-secondary-400 dark:text-secondary-500">
              Type
            </span>
            {CHANNELS.map((ch) => {
              const Icon = ch.icon;
              return (
                <div key={ch.key} className="flex flex-col items-center gap-0.5">
                  <Icon weight="duotone" className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                  <span className="text-[10px] font-medium text-secondary-400 dark:text-secondary-500">
                    {ch.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Category sections */}
          {CATEGORIES.map((cat, ci) => {
            const isCollapsed = collapsed[cat.id] ?? false;
            const CatIcon = cat.icon;
            return (
              <div
                key={cat.id}
                style={{ animationDelay: `${0.15 + ci * 0.05}s` }}
              >
                {/* Category header */}
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={cn(
                    "w-full grid grid-cols-[1fr_repeat(4,64px)] sm:grid-cols-[1fr_repeat(4,80px)] items-center px-5 py-3",
                    "bg-secondary-50/80 dark:bg-secondary-800/40",
                    "border-b border-secondary-200/40 dark:border-secondary-700/30",
                    "hover:bg-secondary-100/80 dark:hover:bg-secondary-800/60",
                    "transition-colors duration-200 group",
                    "active:scale-[0.998]"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  <div className="flex items-center gap-2">
                    {isCollapsed ? (
                      <CaretRight weight="bold" className="h-3.5 w-3.5 text-secondary-400 dark:text-secondary-500 transition-transform duration-200" />
                    ) : (
                      <CaretDown weight="bold" className="h-3.5 w-3.5 text-secondary-400 dark:text-secondary-500 transition-transform duration-200" />
                    )}
                    <CatIcon weight="duotone" className="h-4 w-4 text-primary-500 dark:text-primary-400" />
                    <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-200">
                      {cat.label}
                    </span>
                    <span className="text-[10px] rounded-full bg-secondary-200/60 dark:bg-secondary-700/60 px-2 py-0.5 text-secondary-500 dark:text-secondary-400">
                      {cat.types.length}
                    </span>
                  </div>
                </button>

                {/* Type rows */}
                {!isCollapsed &&
                  cat.types.map((t) => {
                    const TypeIcon = t.icon;
                    return (
                      <div
                        key={t.id}
                        className={cn(
                          "grid grid-cols-[1fr_repeat(4,64px)] sm:grid-cols-[1fr_repeat(4,80px)] items-center px-5 py-3",
                          "border-b border-secondary-100/50 dark:border-secondary-800/40",
                          "hover:bg-primary-50/30 dark:hover:bg-primary-950/20",
                          "transition-colors duration-200",
                          muteAll && "opacity-40"
                        )}
                        style={{
                          animation: `fadeInUp 0.3s ${SPRING} both`,
                          transitionTimingFunction: SPRING,
                        }}
                      >
                        <div className="flex items-center gap-3 pr-2">
                          <TypeIcon weight="duotone" className="h-4 w-4 text-secondary-400 dark:text-secondary-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">
                              {t.label}
                            </p>
                            <p className="text-[11px] text-secondary-400 dark:text-secondary-500 truncate hidden sm:block">
                              {t.description}
                            </p>
                          </div>
                        </div>
                        {CHANNELS.map((ch) => (
                          <div key={ch.key} className="flex justify-center">
                            <Toggle
                              checked={prefs[t.id]?.[ch.key] ?? false}
                              onChange={() => togglePref(t.id, ch.key)}
                              disabled={muteAll}
                            />
                          </div>
                        ))}
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>

        {/* Unsaved changes bar */}
        {hasChanges && (
          <div
            className={cn(
              "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
              "flex items-center gap-3 rounded-2xl",
              "border border-primary-200/60 dark:border-primary-700/50",
              "bg-white/90 dark:bg-secondary-900/90 backdrop-blur-xl",
              "shadow-[0_8px_32px_-8px] shadow-primary-400/20 dark:shadow-primary-900/40",
              "px-5 py-3"
            )}
            style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}
          >
            <div className="h-2 w-2 rounded-full bg-primary-500 animate-pulse" />
            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-200">
              Unsaved changes
            </span>
            <button
              type="button"
              onClick={handleDiscard}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium",
                "text-secondary-600 dark:text-secondary-300",
                "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                "transition-all duration-200 active:scale-[0.98]"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className={cn(
                "rounded-lg px-4 py-1.5 text-sm font-medium",
                "bg-primary-500 text-white hover:bg-primary-600",
                "dark:bg-primary-600 dark:hover:bg-primary-500",
                "shadow-sm shadow-primary-500/25",
                "transition-all duration-200 active:scale-[0.98]",
                saving && "opacity-70 cursor-wait"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              {saving ? (
                <span className="flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Saving
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Check weight="bold" className="h-3.5 w-3.5" />
                  Save
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
