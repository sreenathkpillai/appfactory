"use client";

import * as React from "react";
import {
  Bell,
  BellRinging,
  Envelope,
  DeviceMobile,
  ChatCircle,
  Megaphone,
  Clock,
  Check,
  CaretDown,
  CaretUp,
  CreditCard,
  Users,
  ShieldCheck,
  Gear,
  SlidersHorizontal,
  Eye,
  Lightning,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Channel = "email" | "push" | "sms" | "inApp";
type Priority = "none" | "low" | "normal" | "high" | "urgent";
type Preset = "essential" | "all" | "custom";
type DigestFreq = "realtime" | "daily" | "weekly";

interface NotifType {
  id: string;
  label: string;
  channels: Record<Channel, boolean>;
}

interface Category {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
  darkColor: string;
  iconColor: string;
  priority: Priority;
  types: NotifType[];
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:600px}}`;

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "none", label: "None" },
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const CHANNEL_META: { key: Channel; label: string; icon: React.ElementType }[] = [
  { key: "email", label: "Email", icon: Envelope },
  { key: "push", label: "Push", icon: Bell },
  { key: "sms", label: "SMS", icon: DeviceMobile },
  { key: "inApp", label: "In-App", icon: ChatCircle },
];

const INITIAL_CATEGORIES: Category[] = [
  {
    id: "social",
    label: "Social & Messaging",
    description: "Messages, mentions, and team invitations",
    icon: Users,
    color: "bg-primary-100",
    darkColor: "dark:bg-primary-900/40",
    iconColor: "text-primary-600 dark:text-primary-400",
    priority: "normal",
    types: [
      { id: "new-message", label: "New Message", channels: { email: true, push: true, sms: false, inApp: true } },
      { id: "mention", label: "Mentions", channels: { email: true, push: true, sms: false, inApp: true } },
      { id: "team-invite", label: "Team Invitations", channels: { email: true, push: false, sms: false, inApp: true } },
    ],
  },
  {
    id: "billing",
    label: "Billing & Payments",
    description: "Payment confirmations, invoices, and subscription updates",
    icon: CreditCard,
    color: "bg-secondary-100",
    darkColor: "dark:bg-secondary-800/40",
    iconColor: "text-secondary-600 dark:text-secondary-400",
    priority: "high",
    types: [
      { id: "payment", label: "Payment Received", channels: { email: true, push: true, sms: true, inApp: true } },
      { id: "invoice", label: "Invoice Generated", channels: { email: true, push: false, sms: false, inApp: true } },
      { id: "subscription", label: "Subscription Changes", channels: { email: true, push: true, sms: false, inApp: true } },
    ],
  },
  {
    id: "system",
    label: "System & Security",
    description: "Alerts, maintenance, and security notifications",
    icon: ShieldCheck,
    color: "bg-tertiary-100",
    darkColor: "dark:bg-tertiary-900/40",
    iconColor: "text-tertiary-600 dark:text-tertiary-400",
    priority: "urgent",
    types: [
      { id: "system-alert", label: "System Alerts", channels: { email: true, push: true, sms: true, inApp: true } },
      { id: "security", label: "Security Events", channels: { email: true, push: true, sms: true, inApp: true } },
      { id: "maintenance", label: "Maintenance Windows", channels: { email: true, push: false, sms: false, inApp: true } },
    ],
  },
  {
    id: "marketing",
    label: "Marketing & Updates",
    description: "Product news, weekly digests, and promotions",
    icon: Megaphone,
    color: "bg-primary-50",
    darkColor: "dark:bg-primary-950/30",
    iconColor: "text-primary-500 dark:text-primary-400",
    priority: "low",
    types: [
      { id: "product-updates", label: "Product Updates", channels: { email: true, push: false, sms: false, inApp: true } },
      { id: "weekly-digest", label: "Weekly Digest", channels: { email: true, push: false, sms: false, inApp: false } },
      { id: "promotions", label: "Promotions", channels: { email: false, push: false, sms: false, inApp: false } },
    ],
  },
];

const SAMPLE_NOTIFICATIONS: Record<string, string> = {
  social: "Sarah Chen mentioned you in #design-review: \"Can you look at the new card layout?\"",
  billing: "Payment of $49.00 received for Pro Plan — Invoice #INV-2024-0382",
  system: "Scheduled maintenance on April 12, 2:00 AM - 4:00 AM UTC",
  marketing: "New feature: Collaborative workspaces are now available for all Pro users",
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
        "relative h-5 w-9 rounded-full transition-all duration-300",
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
/*  Priority slider                                                    */
/* ------------------------------------------------------------------ */

function PrioritySlider({ value, onChange }: { value: Priority; onChange: (p: Priority) => void }) {
  const idx = PRIORITIES.findIndex((p) => p.value === value);
  const colors = [
    "bg-secondary-300 dark:bg-secondary-600",
    "bg-primary-300 dark:bg-primary-500",
    "bg-primary-500 dark:bg-primary-400",
    "bg-tertiary-400 dark:bg-tertiary-500",
    "bg-tertiary-600 dark:bg-tertiary-400",
  ];

  return (
    <div className="flex items-center gap-3">
      <SlidersHorizontal weight="duotone" className="h-4 w-4 text-secondary-400 dark:text-secondary-500 shrink-0" />
      <div className="flex gap-1">
        {PRIORITIES.map((p, i) => (
          <button
            key={p.value}
            type="button"
            onClick={() => onChange(p.value)}
            className={cn(
              "h-6 rounded-md px-2.5 text-[11px] font-medium transition-all duration-200",
              "active:scale-[0.95]",
              i <= idx
                ? cn(colors[i], "text-white")
                : "bg-secondary-100 dark:bg-secondary-800 text-secondary-400 dark:text-secondary-500"
            )}
            style={{ transitionTimingFunction: SPRING }}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Category card                                                      */
/* ------------------------------------------------------------------ */

function CategoryCard({
  category,
  expanded,
  onToggleExpand,
  onToggleChannel,
  onPriorityChange,
}: {
  category: Category;
  expanded: boolean;
  onToggleExpand: () => void;
  onToggleChannel: (typeId: string, channel: Channel) => void;
  onPriorityChange: (priority: Priority) => void;
}) {
  const Icon = category.icon;
  const enabledCount = category.types.reduce(
    (sum, t) => sum + Object.values(t.channels).filter(Boolean).length,
    0
  );
  const totalCount = category.types.length * 4;

  return (
    <div
      className={cn(
        "rounded-2xl border border-secondary-200/60 dark:border-secondary-700/50",
        "bg-white/70 dark:bg-secondary-900/50 backdrop-blur-xl",
        "shadow-[0_2px_16px_-4px] shadow-secondary-300/20 dark:shadow-secondary-950/30",
        "overflow-hidden transition-all duration-300"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      {/* Card header */}
      <button
        type="button"
        onClick={onToggleExpand}
        className={cn(
          "w-full flex items-center justify-between p-5",
          "hover:bg-secondary-50/50 dark:hover:bg-secondary-800/30",
          "transition-colors duration-200 active:scale-[0.998]"
        )}
        style={{ transitionTimingFunction: SPRING }}
      >
        <div className="flex items-center gap-3">
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", category.color, category.darkColor)}>
            <Icon weight="duotone" className={cn("h-5 w-5", category.iconColor)} />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">{category.label}</p>
            <p className="text-xs text-secondary-500 dark:text-secondary-400">{category.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-medium text-secondary-400 dark:text-secondary-500 tabular-nums">
            {enabledCount}/{totalCount}
          </span>
          {expanded ? (
            <CaretUp weight="bold" className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
          ) : (
            <CaretDown weight="bold" className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
          )}
        </div>
      </button>

      {/* Inline channel toggles */}
      {!expanded && (
        <div className="flex items-center gap-4 px-5 pb-4">
          {CHANNEL_META.map((ch) => {
            const allOn = category.types.every((t) => t.channels[ch.key]);
            const ChIcon = ch.icon;
            return (
              <div key={ch.key} className="flex items-center gap-1.5">
                <ChIcon weight="duotone" className="h-3.5 w-3.5 text-secondary-400 dark:text-secondary-500" />
                <span className="text-[10px] text-secondary-400 dark:text-secondary-500">{ch.label}</span>
                <div
                  className={cn(
                    "h-2 w-2 rounded-full transition-colors duration-200",
                    allOn ? "bg-primary-500 dark:bg-primary-400" : "bg-secondary-200 dark:bg-secondary-700"
                  )}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Expanded content */}
      {expanded && (
        <div
          className="border-t border-secondary-200/40 dark:border-secondary-700/30"
          style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}
        >
          {/* Priority */}
          <div className="px-5 py-4 border-b border-secondary-100/50 dark:border-secondary-800/40">
            <PrioritySlider value={category.priority} onChange={onPriorityChange} />
          </div>

          {/* Per-type toggles */}
          {category.types.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-secondary-100/30 dark:border-secondary-800/30 last:border-b-0"
            >
              <span className="text-sm text-secondary-700 dark:text-secondary-300 min-w-0">{t.label}</span>
              <div className="flex items-center gap-3">
                {CHANNEL_META.map((ch) => {
                  const ChIcon = ch.icon;
                  return (
                    <div key={ch.key} className="flex items-center gap-1.5">
                      <ChIcon
                        weight="duotone"
                        className={cn(
                          "h-3.5 w-3.5 transition-colors duration-200",
                          t.channels[ch.key]
                            ? "text-primary-500 dark:text-primary-400"
                            : "text-secondary-300 dark:text-secondary-600"
                        )}
                      />
                      <Toggle
                        checked={t.channels[ch.key]}
                        onChange={() => onToggleChannel(t.id, ch.key)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Preview */}
          <div className="px-5 py-4 bg-secondary-50/50 dark:bg-secondary-800/30">
            <div className="flex items-center gap-2 mb-2">
              <Eye weight="duotone" className="h-3.5 w-3.5 text-secondary-400 dark:text-secondary-500" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-secondary-400 dark:text-secondary-500">
                Preview
              </span>
            </div>
            <div
              className={cn(
                "rounded-xl border border-secondary-200/50 dark:border-secondary-700/40",
                "bg-white/80 dark:bg-secondary-900/60 backdrop-blur-sm",
                "p-3 flex items-start gap-3"
              )}
            >
              <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg shrink-0", category.color, category.darkColor)}>
                <Icon weight="duotone" className={cn("h-4 w-4", category.iconColor)} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-secondary-700 dark:text-secondary-300">
                  {category.label}
                </p>
                <p className="text-[11px] text-secondary-500 dark:text-secondary-400 mt-0.5 line-clamp-2">
                  {SAMPLE_NOTIFICATIONS[category.id]}
                </p>
                <p className="text-[10px] text-secondary-400 dark:text-secondary-500 mt-1">Just now</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function PrefsCards() {
  const [categories, setCategories] = React.useState<Category[]>(INITIAL_CATEGORIES);
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [preset, setPreset] = React.useState<Preset>("custom");
  const [digestFreq, setDigestFreq] = React.useState<DigestFreq>("daily");

  const toggleExpand = (id: string) => {
    setExpanded((prev) => (prev === id ? null : id));
  };

  const toggleChannel = (catId: string, typeId: string, channel: Channel) => {
    setPreset("custom");
    setCategories((cats) =>
      cats.map((c) =>
        c.id === catId
          ? {
              ...c,
              types: c.types.map((t) =>
                t.id === typeId
                  ? { ...t, channels: { ...t.channels, [channel]: !t.channels[channel] } }
                  : t
              ),
            }
          : c
      )
    );
  };

  const changePriority = (catId: string, priority: Priority) => {
    setCategories((cats) =>
      cats.map((c) => (c.id === catId ? { ...c, priority } : c))
    );
  };

  const applyPreset = (p: Preset) => {
    setPreset(p);
    if (p === "essential") {
      setCategories((cats) =>
        cats.map((c) => ({
          ...c,
          types: c.types.map((t) => ({
            ...t,
            channels: {
              email: c.id === "system" || c.id === "billing",
              push: c.id === "system",
              sms: false,
              inApp: true,
            },
          })),
        }))
      );
    } else if (p === "all") {
      setCategories((cats) =>
        cats.map((c) => ({
          ...c,
          types: c.types.map((t) => ({
            ...t,
            channels: { email: true, push: true, sms: true, inApp: true },
          })),
        }))
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-primary-50/30 to-secondary-50 dark:from-secondary-950 dark:via-primary-950/20 dark:to-secondary-950 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-2xl" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-50 tracking-tight">
            Notification Preferences
          </h1>
          <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
            Customize how you receive notifications for each category.
          </p>
        </div>

        {/* Quick presets + digest */}
        <div
          className={cn(
            "rounded-2xl border border-secondary-200/60 dark:border-secondary-700/50",
            "bg-white/70 dark:bg-secondary-900/50 backdrop-blur-xl",
            "shadow-[0_2px_16px_-4px] shadow-secondary-300/20 dark:shadow-secondary-950/30",
            "p-5 mb-6"
          )}
          style={{ animation: `fadeInUp 0.5s ${SPRING} 0.05s both` }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">Quick Presets</p>
              <p className="text-xs text-secondary-500 dark:text-secondary-400">Apply a preset or customize below</p>
            </div>
            <div className="flex gap-2">
              {(["essential", "all", "custom"] as Preset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200",
                    "active:scale-[0.95]",
                    preset === p
                      ? "bg-primary-500 text-white shadow-sm shadow-primary-500/25 dark:bg-primary-600"
                      : "bg-secondary-100 text-secondary-600 hover:bg-secondary-200 dark:bg-secondary-800 dark:text-secondary-300 dark:hover:bg-secondary-700"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  {p === "essential" ? "Essential Only" : p === "all" ? "All" : "Custom"}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-secondary-200/40 dark:border-secondary-700/30 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock weight="duotone" className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
              <span className="text-sm text-secondary-700 dark:text-secondary-300">Email Digest Frequency</span>
            </div>
            <select
              value={digestFreq}
              onChange={(e) => setDigestFreq(e.target.value as DigestFreq)}
              className={cn(
                "rounded-lg border border-secondary-200 dark:border-secondary-700",
                "bg-white/60 dark:bg-secondary-800/60 backdrop-blur-sm",
                "px-3 py-1.5 text-sm text-secondary-700 dark:text-secondary-300",
                "focus:outline-none focus:ring-2 focus:ring-primary-400/50",
                "transition-all duration-200"
              )}
            >
              <option value="realtime">Real-time</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
        </div>

        {/* Category cards */}
        <div className="flex flex-col gap-4">
          {categories.map((cat, i) => (
            <div
              key={cat.id}
              style={{ animation: `fadeInUp 0.5s ${SPRING} ${0.1 + i * 0.06}s both` }}
            >
              <CategoryCard
                category={cat}
                expanded={expanded === cat.id}
                onToggleExpand={() => toggleExpand(cat.id)}
                onToggleChannel={(typeId, channel) => toggleChannel(cat.id, typeId, channel)}
                onPriorityChange={(priority) => changePriority(cat.id, priority)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
