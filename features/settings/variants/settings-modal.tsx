"use client";

import * as React from "react";
import { Gear, User, Bell, Shield, Palette, Globe, Key, X, MagnifyingGlass, CaretDown, CaretRight, Sun, Moon, Desktop, Check, FloppyDisk } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

interface SettingsPageProps { appName?: string }

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const KF = `
@keyframes overlayIn{0%{opacity:0}100%{opacity:1}}
@keyframes modalSlideUp{0%{opacity:0;transform:translateY(24px) scale(0.98)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}`;

const NAV = [
  { id: "general", label: "General", icon: Gear },
  { id: "account", label: "Account", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy & Security", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
] as const;

type NavId = (typeof NAV)[number]["id"];

const NOTIF_ITEMS = [
  { label: "Product updates", desc: "New features and improvements", on: true },
  { label: "Security alerts", desc: "Unusual login activity", on: true },
  { label: "Marketing emails", desc: "Tips and special offers", on: false },
  { label: "Team activity", desc: "Mentions and assignments", on: true },
];

const ACCENTS = ["#6366f1", "#8b5cf6", "#ec4899", "#f97316", "#10b981", "#06b6d4", "#3b82f6"];
const inputCls = "mt-1.5 block w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-white/50 dark:bg-primary-800/50 px-3 py-2 text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 focus:border-accent-500 focus:ring-1 focus:ring-accent-500 outline-none transition-colors";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function Toggle({ on, flip }: { on: boolean; flip: () => void }) {
  return (
    <button type="button" onClick={flip} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${on ? "bg-accent-500 dark:bg-accent-400" : "bg-primary-200 dark:bg-primary-700"}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${on ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

function Section({ title, open: init = true, visible, children }: { title: string; open?: boolean; visible: boolean; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(init);
  if (!visible) return null;
  return (
    <div className="border-b border-primary-200/40 dark:border-primary-700/40 last:border-b-0">
      <button type="button" onClick={() => setOpen(p => !p)} className="w-full flex items-center justify-between py-4 text-sm font-semibold text-primary-800 dark:text-primary-200 hover:text-accent-600 dark:hover:text-accent-400 transition-colors">
        {title}
        {open ? <CaretDown weight="bold" className="w-4 h-4 text-primary-400" /> : <CaretRight weight="bold" className="w-4 h-4 text-primary-400" />}
      </button>
      {open && <div className="pb-5 space-y-4" style={{ animation: `fadeIn 0.25s ${SPRING} both` }}>{children}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SettingsModal({ appName = "Settings" }: SettingsPageProps) {
  const [group, setGroup] = React.useState<NavId>("general");
  const [search, setSearch] = React.useState("");
  const [notifs, setNotifs] = React.useState(NOTIF_ITEMS.map(n => n.on));
  const [theme, setTheme] = React.useState<"light"|"dark"|"system">("system");
  const [accent, setAccent] = React.useState(ACCENTS[0]);
  const [profileVis, setProfileVis] = React.useState(true);
  const [dataShare, setDataShare] = React.useState(false);

  const q = search.toLowerCase();
  const match = (t: string) => !search || t.toLowerCase().includes(q);
  const themes = [{ id: "light" as const, label: "Light", icon: Sun }, { id: "dark" as const, label: "Dark", icon: Moon }, { id: "system" as const, label: "System", icon: Desktop }];

  return (
    <div data-testid="settings-page" className="min-h-screen bg-primary-50 dark:bg-primary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Overlay */}
      <div className="fixed inset-0 z-40 bg-primary-950/60 backdrop-blur-sm" style={{ animation: `overlayIn 0.3s ${SPRING} both` }} />

      {/* Modal */}
      <div className="fixed inset-4 sm:inset-8 lg:inset-12 z-50 flex flex-col rounded-2xl bg-white/90 dark:bg-primary-900/90 backdrop-blur-xl border border-primary-200/60 dark:border-primary-800/60 shadow-2xl overflow-hidden" style={{ animation: `modalSlideUp 0.5s ${SPRING} 80ms both` }}>

        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-primary-200/60 dark:border-primary-700/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center"><Gear weight="duotone" className="w-4.5 h-4.5 text-accent-600 dark:text-accent-400" /></div>
            <h1 className="text-lg font-semibold text-primary-900 dark:text-primary-50">{appName}</h1>
          </div>
          <button type="button" className="w-8 h-8 rounded-lg flex items-center justify-center text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800 hover:text-primary-700 dark:hover:text-primary-200 transition-colors">
            <X weight="bold" className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="px-6 py-3 border-b border-primary-200/40 dark:border-primary-700/40">
          <div className="relative">
            <MagnifyingGlass weight="regular" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
            <input type="text" placeholder="Search settings..." value={search} onChange={e => setSearch(e.target.value)} className="w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-primary-50/50 dark:bg-primary-800/50 pl-10 pr-4 py-2 text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 focus:border-accent-500 focus:ring-1 focus:ring-accent-500 outline-none transition-colors" />
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <nav className="w-52 flex-shrink-0 border-r border-primary-200/40 dark:border-primary-700/40 py-4 px-3 overflow-y-auto">
            <div className="space-y-1">
              {NAV.map((n, i) => { const I = n.icon; const a = group === n.id; return (
                <button key={n.id} type="button" onClick={() => setGroup(n.id)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${a ? "bg-accent-50 dark:bg-accent-900/20 text-accent-700 dark:text-accent-300 shadow-sm" : "text-primary-600 dark:text-primary-400 hover:bg-primary-100/60 dark:hover:bg-primary-800/40 hover:text-primary-800 dark:hover:text-primary-200"}`}
                  style={{ animation: `fadeIn 0.3s ${SPRING} ${60 * i}ms both` }}>
                  <I weight={a ? "fill" : "duotone"} className="w-4.5 h-4.5" />{n.label}
                </button>
              ); })}
            </div>
          </nav>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-8 py-6">
            {group === "general" && (
              <div style={{ animation: `fadeIn 0.3s ${SPRING} both` }}>
                <Section title="App Configuration" visible={match("app configuration name")}>
                  <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">Application Name</span><input type="text" defaultValue={appName} className={inputCls} /></label>
                  <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">Timezone</span>
                    <select className={inputCls}><option>UTC-8 (PST)</option><option>UTC-5 (EST)</option><option>UTC+0 (GMT)</option><option>UTC+1 (CET)</option></select>
                  </label>
                </Section>
                <Section title="Language & Region" visible={match("language region")}>
                  <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300 flex items-center gap-1.5"><Globe weight="duotone" className="w-4 h-4" />Language</span>
                    <select className={inputCls}><option>English</option><option>Spanish</option><option>French</option><option>German</option></select>
                  </label>
                </Section>
              </div>
            )}

            {group === "account" && (
              <div style={{ animation: `fadeIn 0.3s ${SPRING} both` }}>
                <Section title="Profile Information" visible={match("profile name email")}>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">First Name</span><input type="text" defaultValue="Alex" className={inputCls} /></label>
                    <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">Last Name</span><input type="text" defaultValue="Morgan" className={inputCls} /></label>
                  </div>
                  <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">Email</span><input type="email" defaultValue="alex@example.com" className={inputCls} /></label>
                  <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">Bio</span><textarea rows={3} defaultValue="Product designer and creative technologist." className={`${inputCls} resize-none`} /></label>
                </Section>
                <Section title="Password & Security" visible={match("password security")}>
                  <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300 flex items-center gap-1.5"><Key weight="duotone" className="w-4 h-4" />Current Password</span><input type="password" placeholder="********" className={inputCls} /></label>
                  <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">New Password</span><input type="password" placeholder="********" className={inputCls} /></label>
                </Section>
              </div>
            )}

            {group === "notifications" && (
              <div style={{ animation: `fadeIn 0.3s ${SPRING} both` }}>
                <Section title="Email Notifications" visible={match("email notification")}>
                  {NOTIF_ITEMS.slice(0, 2).map((n, i) => (
                    <div key={n.label} className="flex items-center justify-between py-1">
                      <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">{n.label}</p><p className="text-xs text-primary-400 dark:text-primary-500">{n.desc}</p></div>
                      <Toggle on={notifs[i]} flip={() => setNotifs(p => p.map((v, j) => j === i ? !v : v))} />
                    </div>
                  ))}
                </Section>
                <Section title="Push Notifications" visible={match("push notification")}>
                  {NOTIF_ITEMS.slice(2).map((n, idx) => { const i = idx + 2; return (
                    <div key={n.label} className="flex items-center justify-between py-1">
                      <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">{n.label}</p><p className="text-xs text-primary-400 dark:text-primary-500">{n.desc}</p></div>
                      <Toggle on={notifs[i]} flip={() => setNotifs(p => p.map((v, j) => j === i ? !v : v))} />
                    </div>
                  ); })}
                </Section>
              </div>
            )}

            {group === "privacy" && (
              <div style={{ animation: `fadeIn 0.3s ${SPRING} both` }}>
                <Section title="Profile Visibility" visible={match("profile visibility")}>
                  <div className="flex items-center justify-between py-1">
                    <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">Public profile</p><p className="text-xs text-primary-400">Allow anyone to view your profile</p></div>
                    <Toggle on={profileVis} flip={() => setProfileVis(p => !p)} />
                  </div>
                </Section>
                <Section title="Data & Privacy" visible={match("data privacy sharing")}>
                  <div className="flex items-center justify-between py-1">
                    <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">Data sharing</p><p className="text-xs text-primary-400">Share anonymized usage data to improve the product</p></div>
                    <Toggle on={dataShare} flip={() => setDataShare(p => !p)} />
                  </div>
                </Section>
              </div>
            )}

            {group === "appearance" && (
              <div style={{ animation: `fadeIn 0.3s ${SPRING} both` }}>
                <Section title="Theme" visible={match("theme light dark")}>
                  <div className="grid grid-cols-3 gap-3">
                    {themes.map(t => { const I = t.icon; const a = theme === t.id; return (
                      <button key={t.id} type="button" onClick={() => setTheme(t.id)} className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-4 text-sm font-medium transition-all duration-200 ${a ? "border-accent-500 bg-accent-50 dark:bg-accent-900/20 text-accent-700 dark:text-accent-300 shadow-sm" : "border-primary-200 dark:border-primary-700 bg-white/50 dark:bg-primary-800/50 text-primary-600 dark:text-primary-400 hover:border-primary-300"}`}>
                        <I weight={a ? "fill" : "duotone"} className="w-6 h-6" />{t.label}
                      </button>
                    ); })}
                  </div>
                </Section>
                <Section title="Accent Color" visible={match("accent color")}>
                  <div className="flex gap-3">
                    {ACCENTS.map(c => (
                      <button key={c} type="button" onClick={() => setAccent(c)} className="w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-110" style={{ backgroundColor: c }}>
                        {accent === c && <Check weight="bold" className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                  </div>
                </Section>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-primary-200/60 dark:border-primary-700/60 bg-primary-50/50 dark:bg-primary-800/30">
          <button type="button" className="rounded-lg border border-primary-200 dark:border-primary-700 bg-white/50 dark:bg-primary-800/50 text-primary-700 dark:text-primary-300 px-5 py-2 text-sm font-medium hover:bg-primary-50 dark:hover:bg-primary-700/50 transition-colors">Cancel</button>
          <button type="button" className="flex items-center gap-2 rounded-lg bg-accent-500 hover:bg-accent-600 dark:bg-accent-600 dark:hover:bg-accent-500 text-white px-5 py-2 text-sm font-medium transition-colors">
            <FloppyDisk weight="bold" className="w-4 h-4" />Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
