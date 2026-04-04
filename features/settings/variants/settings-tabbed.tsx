"use client";

import * as React from "react";
import { Gear, User, Bell, Shield, Palette, Globe, Key, Camera, Sun, Moon, Desktop, Check } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

interface SettingsPageProps { appName?: string }

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes slideIn{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}`;

const TABS = [
  { id: "general", label: "General", icon: Gear },
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
] as const;

type TabId = (typeof TABS)[number]["id"];

const NOTIF_TYPES = [
  { label: "Email notifications", desc: "Receive updates via email" },
  { label: "Push notifications", desc: "Browser push alerts" },
  { label: "Marketing emails", desc: "Product news and offers" },
  { label: "Security alerts", desc: "Login attempts and changes" },
  { label: "Weekly digest", desc: "Summary of weekly activity" },
];

const SESSIONS = [
  { device: "Chrome on macOS", loc: "San Francisco, CA", time: "Active now" },
  { device: "Safari on iPhone", loc: "San Francisco, CA", time: "2 hours ago" },
  { device: "Firefox on Windows", loc: "New York, NY", time: "3 days ago" },
];

const ACCENTS = ["#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f97316", "#10b981", "#06b6d4", "#3b82f6"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const inputCls = "mt-1.5 block w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-white/50 dark:bg-primary-800/50 px-3 py-2 text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 focus:border-accent-500 focus:ring-1 focus:ring-accent-500 outline-none transition-colors";

function Toggle({ on, flip }: { on: boolean; flip: () => void }) {
  return (
    <button type="button" onClick={flip} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${on ? "bg-accent-500 dark:bg-accent-400" : "bg-primary-200 dark:bg-primary-700"}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${on ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

function Label({ children, icon: Icon }: { children: React.ReactNode; icon?: React.ComponentType<{ weight?: string; className?: string }> }) {
  return (
    <span className="text-sm font-medium text-primary-700 dark:text-primary-300 flex items-center gap-1.5">
      {Icon && <Icon weight="duotone" className="w-4 h-4" />}{children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Tab panels                                                         */
/* ------------------------------------------------------------------ */

function GeneralPanel({ appName }: { appName: string }) {
  return (
    <div className="space-y-4" style={{ animation: `slideIn 0.4s ${SPRING} both` }}>
      <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-50">General Settings</h2>
      <label className="block"><Label>Application Name</Label><input type="text" defaultValue={appName} className={inputCls} /></label>
      <label className="block"><Label icon={Globe}>Language</Label>
        <select className={inputCls}>{["English","Spanish","French","German","Japanese"].map(l=><option key={l}>{l}</option>)}</select>
      </label>
      <label className="block"><Label>Timezone</Label>
        <select className={inputCls}>{["UTC-8 (PST)","UTC-5 (EST)","UTC+0 (GMT)","UTC+1 (CET)","UTC+9 (JST)"].map(t=><option key={t}>{t}</option>)}</select>
      </label>
    </div>
  );
}

function ProfilePanel() {
  return (
    <div className="space-y-5" style={{ animation: `slideIn 0.4s ${SPRING} both` }}>
      <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-50">Profile</h2>
      <div className="flex items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-800 border-2 border-dashed border-primary-300 dark:border-primary-600 flex items-center justify-center cursor-pointer hover:border-accent-500 transition-colors group">
          <Camera weight="duotone" className="w-7 h-7 text-primary-400 group-hover:text-accent-500 transition-colors" />
        </div>
        <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">Upload avatar</p><p className="text-xs text-primary-400">JPG, PNG or SVG. Max 2MB.</p></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="block"><Label>First Name</Label><input type="text" defaultValue="Alex" className={inputCls} /></label>
        <label className="block"><Label>Last Name</Label><input type="text" defaultValue="Morgan" className={inputCls} /></label>
      </div>
      <label className="block"><Label>Email</Label><input type="email" defaultValue="alex@example.com" className={inputCls} /></label>
      <label className="block"><Label>Bio</Label><textarea rows={3} defaultValue="Product designer and creative technologist." className={`${inputCls} resize-none`} /></label>
    </div>
  );
}

function NotificationsPanel() {
  const [toggles, setToggles] = React.useState([true, true, false, true, false]);
  return (
    <div className="space-y-5" style={{ animation: `slideIn 0.4s ${SPRING} both` }}>
      <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-50">Notifications</h2>
      {NOTIF_TYPES.map((n, i) => (
        <div key={n.label} className="flex items-center justify-between py-1">
          <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">{n.label}</p><p className="text-xs text-primary-400 dark:text-primary-500">{n.desc}</p></div>
          <Toggle on={toggles[i]} flip={() => setToggles(p => p.map((v, j) => j === i ? !v : v))} />
        </div>
      ))}
    </div>
  );
}

function SecurityPanel() {
  const [twoFA, setTwoFA] = React.useState(false);
  return (
    <div className="space-y-5" style={{ animation: `slideIn 0.4s ${SPRING} both` }}>
      <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-50">Security</h2>
      <label className="block"><Label icon={Key}>Current Password</Label><input type="password" placeholder="********" className={inputCls} /></label>
      <label className="block"><Label>New Password</Label><input type="password" placeholder="********" className={inputCls} /></label>
      <div className="flex items-center justify-between py-3 border-t border-primary-200/60 dark:border-primary-700/60">
        <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">Two-factor authentication</p><p className="text-xs text-primary-400">Add an extra layer of security</p></div>
        <Toggle on={twoFA} flip={() => setTwoFA(p => !p)} />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-200 mb-3">Active Sessions</h3>
        <div className="space-y-2">
          {SESSIONS.map((s, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-primary-50/80 dark:bg-primary-800/40 px-4 py-3">
              <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">{s.device}</p><p className="text-xs text-primary-400">{s.loc}</p></div>
              <span className={`text-xs font-medium ${i === 0 ? "text-accent-600 dark:text-accent-400" : "text-primary-400"}`}>{s.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AppearancePanel() {
  const [theme, setTheme] = React.useState<"light"|"dark"|"system">("system");
  const [accent, setAccent] = React.useState(ACCENTS[0]);
  const themes = [{ id: "light" as const, label: "Light", icon: Sun }, { id: "dark" as const, label: "Dark", icon: Moon }, { id: "system" as const, label: "System", icon: Desktop }];
  return (
    <div className="space-y-6" style={{ animation: `slideIn 0.4s ${SPRING} both` }}>
      <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-50">Appearance</h2>
      <div>
        <p className="text-sm font-medium text-primary-700 dark:text-primary-300 mb-3">Theme</p>
        <div className="grid grid-cols-3 gap-3">
          {themes.map(t => { const I = t.icon; const a = theme === t.id; return (
            <button key={t.id} type="button" onClick={() => setTheme(t.id)} className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-4 text-sm font-medium transition-all duration-200 ${a ? "border-accent-500 bg-accent-50 dark:bg-accent-900/20 text-accent-700 dark:text-accent-300 shadow-sm" : "border-primary-200 dark:border-primary-700 bg-white/50 dark:bg-primary-800/50 text-primary-600 dark:text-primary-400 hover:border-primary-300"}`}>
              <I weight={a ? "fill" : "duotone"} className="w-6 h-6" />{t.label}
            </button>
          ); })}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-primary-700 dark:text-primary-300 mb-3">Accent Color</p>
        <div className="flex gap-3">
          {ACCENTS.map(c => (
            <button key={c} type="button" onClick={() => setAccent(c)} className="w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-110" style={{ backgroundColor: c }}>
              {accent === c && <Check weight="bold" className="w-4 h-4 text-white" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SettingsTabbed({ appName = "Settings" }: SettingsPageProps) {
  const [tab, setTab] = React.useState<TabId>("general");
  const panels: Record<TabId, React.ReactNode> = { general: <GeneralPanel appName={appName} />, profile: <ProfilePanel />, notifications: <NotificationsPanel />, security: <SecurityPanel />, appearance: <AppearancePanel /> };

  return (
    <div data-testid="settings-page" className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/4 w-[800px] h-[800px] rounded-full bg-accent-500/5 dark:bg-accent-500/[0.03] blur-3xl" />
        <div className="absolute -bottom-1/3 -left-1/4 w-[600px] h-[600px] rounded-full bg-secondary-500/5 dark:bg-secondary-500/[0.03] blur-3xl" />
      </div>
      <div className="mx-auto max-w-5xl mb-8" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">{appName}</h1>
        <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">Manage your account preferences and application configuration.</p>
      </div>
      <div className="mx-auto max-w-5xl flex gap-6" style={{ animation: `fadeInUp 0.5s ${SPRING} 100ms both` }}>
        <nav className="w-52 flex-shrink-0">
          <div className="sticky top-8 space-y-1">
            {TABS.map((t, i) => { const I = t.icon; const a = tab === t.id; return (
              <button key={t.id} type="button" onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${a ? "bg-white/80 dark:bg-primary-800/60 text-accent-700 dark:text-accent-300 shadow-sm backdrop-blur-sm border border-primary-200/60 dark:border-primary-700/60" : "text-primary-600 dark:text-primary-400 hover:bg-white/40 dark:hover:bg-primary-800/30 hover:text-primary-800 dark:hover:text-primary-200"}`}
                style={{ animation: `fadeIn 0.3s ${SPRING} ${80 * i}ms both` }}>
                <I weight={a ? "fill" : "duotone"} className="w-5 h-5" />{t.label}
              </button>
            ); })}
          </div>
        </nav>
        <div className="flex-1 rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 p-6 min-h-[480px]">
          {panels[tab]}
        </div>
      </div>
    </div>
  );
}
