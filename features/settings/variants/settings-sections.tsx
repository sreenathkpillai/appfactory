"use client";

import * as React from "react";
import { User, Bell, Shield, Plugs, Trash, Globe, Eye, EyeSlash, Link as LinkIcon, Warning, CaretRight } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

interface SettingsPageProps { appName?: string }

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.97)}100%{opacity:1;transform:scale(1)}}`;

const SECTIONS = [
  { id: "account", label: "Account", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy", icon: Shield },
  { id: "integrations", label: "Integrations", icon: Plugs },
  { id: "danger", label: "Danger Zone", icon: Warning },
] as const;

const NOTIF_PREFS = [
  { label: "Email notifications", desc: "Get notified about account activity", on: true },
  { label: "Push notifications", desc: "Receive browser push alerts", on: true },
  { label: "Marketing emails", desc: "Product updates and offers", on: false },
  { label: "Security alerts", desc: "Login and security events", on: true },
  { label: "Team mentions", desc: "When someone mentions you", on: true },
];

const PRIVACY_OPTS = [
  { label: "Profile visibility", desc: "Allow others to view your profile", on: true },
  { label: "Show online status", desc: "Let others see when you're active", on: false },
  { label: "Search engine indexing", desc: "Allow search engines to index your profile", on: false },
  { label: "Data sharing", desc: "Share anonymized usage data", on: true },
];

const INTEGRATIONS = [
  { name: "Slack", desc: "Send notifications to Slack channels", connected: true, color: "bg-[#4a154b]" },
  { name: "GitHub", desc: "Link repositories and track commits", connected: true, color: "bg-[#24292e]" },
  { name: "Figma", desc: "Sync design files and components", connected: false, color: "bg-[#a259ff]" },
  { name: "Linear", desc: "Sync issues and project boards", connected: false, color: "bg-[#5e6ad2]" },
];

const inputCls = "mt-1.5 block w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-white/50 dark:bg-primary-800/50 px-3 py-2 text-sm text-primary-900 dark:text-primary-100 focus:border-accent-500 focus:ring-1 focus:ring-accent-500 outline-none transition-colors";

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

function Card({ id, title, icon: Icon, danger, delay, children }: { id: string; title: string; icon: React.ComponentType<{ weight?: string; className?: string }>; danger?: boolean; delay: number; children: React.ReactNode }) {
  const accent = danger ? "bg-error-100 dark:bg-error-900/40 text-error-600 dark:text-error-400" : "bg-accent-100 dark:bg-accent-900/30 text-accent-600 dark:text-accent-400";
  const border = danger ? "bg-error-50/50 dark:bg-error-950/20 border-error-300/60 dark:border-error-800/60" : "bg-white/70 dark:bg-primary-900/50 border-primary-200/60 dark:border-primary-800/60";
  return (
    <section id={id} className={`scroll-mt-8 rounded-xl backdrop-blur-sm border p-6 ${border}`} style={{ animation: `scaleIn 0.5s ${SPRING} ${delay}ms both` }}>
      <div className="flex items-center gap-2.5 mb-5">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent}`}><Icon weight="duotone" className="w-4.5 h-4.5" /></div>
        <h2 className={`text-lg font-semibold ${danger ? "text-error-800 dark:text-error-200" : "text-primary-900 dark:text-primary-50"}`}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SettingsSections({ appName = "Settings" }: SettingsPageProps) {
  const [notifs, setNotifs] = React.useState(NOTIF_PREFS.map(n => n.on));
  const [privacy, setPrivacy] = React.useState(PRIVACY_OPTS.map(p => p.on));
  const [active, setActive] = React.useState("account");

  React.useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      const v = entries.find(e => e.isIntersecting);
      if (v?.target.id) setActive(v.target.id);
    }, { rootMargin: "-20% 0px -60% 0px" });
    SECTIONS.forEach(s => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  return (
    <div data-testid="settings-page" className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/3 right-0 w-[700px] h-[700px] rounded-full bg-accent-500/5 dark:bg-accent-500/[0.03] blur-3xl" />
        <div className="absolute bottom-0 -left-1/4 w-[500px] h-[500px] rounded-full bg-secondary-500/5 dark:bg-secondary-500/[0.03] blur-3xl" />
      </div>

      <div className="mx-auto max-w-5xl mb-8" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">{appName}</h1>
        <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">Configure your account, notifications, privacy, and integrations.</p>
      </div>

      <div className="mx-auto max-w-5xl flex gap-8">
        {/* Sticky sidebar */}
        <nav className="hidden lg:block w-48 flex-shrink-0">
          <div className="sticky top-8 space-y-1">
            {SECTIONS.map((s, i) => { const I = s.icon; const a = active === s.id; return (
              <a key={s.id} href={`#${s.id}`} onClick={e => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" }); }}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${a ? (s.id === "danger" ? "bg-error-50 dark:bg-error-900/20 text-error-700 dark:text-error-300" : "bg-white/80 dark:bg-primary-800/60 text-accent-700 dark:text-accent-300 shadow-sm") : "text-primary-500 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200"}`}
                style={{ animation: `fadeIn 0.3s ${SPRING} ${60 * i}ms both` }}>
                <I weight={a ? "fill" : "regular"} className="w-4 h-4" />{s.label}
              </a>
            ); })}
          </div>
        </nav>

        {/* Sections */}
        <div className="flex-1 space-y-6">
          <Card id="account" title="Account" icon={User} delay={100}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">Full Name</span><input type="text" defaultValue="Alex Morgan" className={inputCls} /></label>
                <label className="block"><span className="text-sm font-medium text-primary-700 dark:text-primary-300">Email</span><input type="email" defaultValue="alex@example.com" className={inputCls} /></label>
              </div>
              <label className="block">
                <span className="text-sm font-medium text-primary-700 dark:text-primary-300 flex items-center gap-1.5"><Globe weight="duotone" className="w-4 h-4" />Language</span>
                <select className={inputCls}><option>English</option><option>Spanish</option><option>French</option><option>German</option></select>
              </label>
              <button type="button" className="rounded-lg bg-accent-500 hover:bg-accent-600 dark:bg-accent-600 dark:hover:bg-accent-500 text-white px-4 py-2 text-sm font-medium transition-colors">Save Changes</button>
            </div>
          </Card>

          <Card id="notifications" title="Notifications" icon={Bell} delay={200}>
            <div className="space-y-3">
              {NOTIF_PREFS.map((n, i) => (
                <div key={n.label} className="flex items-center justify-between py-1">
                  <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">{n.label}</p><p className="text-xs text-primary-400 dark:text-primary-500">{n.desc}</p></div>
                  <Toggle on={notifs[i]} flip={() => setNotifs(p => p.map((v, j) => j === i ? !v : v))} />
                </div>
              ))}
            </div>
          </Card>

          <Card id="privacy" title="Privacy" icon={Shield} delay={300}>
            <div className="space-y-3">
              {PRIVACY_OPTS.map((p, i) => (
                <div key={p.label} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-3">
                    {privacy[i] ? <Eye weight="duotone" className="w-4 h-4 text-accent-500 dark:text-accent-400" /> : <EyeSlash weight="duotone" className="w-4 h-4 text-primary-400" />}
                    <div><p className="text-sm font-medium text-primary-800 dark:text-primary-200">{p.label}</p><p className="text-xs text-primary-400 dark:text-primary-500">{p.desc}</p></div>
                  </div>
                  <Toggle on={privacy[i]} flip={() => setPrivacy(prev => prev.map((v, j) => j === i ? !v : v))} />
                </div>
              ))}
            </div>
          </Card>

          <Card id="integrations" title="Integrations" icon={Plugs} delay={400}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INTEGRATIONS.map(integ => (
                <div key={integ.name} className="flex items-center gap-3 rounded-lg bg-primary-50/80 dark:bg-primary-800/40 border border-primary-200/40 dark:border-primary-700/40 px-4 py-3 hover:shadow-sm transition-shadow">
                  <div className={`w-9 h-9 rounded-lg ${integ.color} flex items-center justify-center`}><LinkIcon weight="bold" className="w-4 h-4 text-white" /></div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium text-primary-800 dark:text-primary-200">{integ.name}</p><p className="text-xs text-primary-400 truncate">{integ.desc}</p></div>
                  <button type="button" className={`text-xs font-medium px-3 py-1 rounded-md transition-colors ${integ.connected ? "bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300" : "bg-primary-100 dark:bg-primary-700/50 text-primary-600 dark:text-primary-300 hover:bg-primary-200"}`}>
                    {integ.connected ? "Connected" : "Connect"}
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <Card id="danger" title="Danger Zone" icon={Warning} danger delay={500}>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium text-error-800 dark:text-error-200">Delete account</p><p className="text-xs text-error-600/70 dark:text-error-400/70">Permanently delete your account and all data. This cannot be undone.</p></div>
                <button type="button" className="flex items-center gap-1.5 rounded-lg bg-error-500 hover:bg-error-600 dark:bg-error-600 dark:hover:bg-error-500 text-white px-4 py-2 text-sm font-medium transition-colors">
                  <Trash weight="bold" className="w-4 h-4" />Delete Account
                </button>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-error-200/60 dark:border-error-800/40">
                <div><p className="text-sm font-medium text-error-800 dark:text-error-200">Export data</p><p className="text-xs text-error-600/70 dark:text-error-400/70">Download a copy of all your data before deleting.</p></div>
                <button type="button" className="flex items-center gap-1.5 rounded-lg border border-error-300 dark:border-error-700 text-error-700 dark:text-error-300 px-4 py-2 text-sm font-medium hover:bg-error-50 dark:hover:bg-error-900/30 transition-colors">
                  Export<CaretRight weight="bold" className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
