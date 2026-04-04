"use client";

import * as React from "react";
import { MagnifyingGlass, Clock, ArrowRight, X, Command, File, User, GearSix, Trash, Funnel } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

type FilterTab = "all" | "pages" | "users" | "settings";
interface SearchResult { id: string; type: FilterTab; title: string; desc: string; icon: typeof File }

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const KF = `
@keyframes slideInLeft{0%{opacity:0;transform:translateX(-100%)}100%{opacity:1;transform:translateX(0)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}`;

const TABS: { label: string; value: FilterTab; icon: typeof File }[] = [
  { label: "All", value: "all", icon: MagnifyingGlass },
  { label: "Pages", value: "pages", icon: File },
  { label: "Users", value: "users", icon: User },
  { label: "Settings", value: "settings", icon: GearSix },
];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ALL_RESULTS: SearchResult[] = [
  { id: "1",  type: "pages",    title: "Dashboard",            desc: "/dashboard",                icon: File },
  { id: "2",  type: "pages",    title: "Analytics overview",   desc: "/analytics",                icon: File },
  { id: "3",  type: "pages",    title: "Team management",      desc: "/settings/team",            icon: File },
  { id: "4",  type: "pages",    title: "Billing & plans",      desc: "/settings/billing",         icon: File },
  { id: "5",  type: "pages",    title: "Notifications center", desc: "/notifications",            icon: File },
  { id: "6",  type: "users",    title: "Amara Chen",           desc: "Engineering lead",          icon: User },
  { id: "7",  type: "users",    title: "David Okafor",         desc: "Product designer",          icon: User },
  { id: "8",  type: "users",    title: "Priya Sharma",         desc: "Frontend engineer",         icon: User },
  { id: "9",  type: "users",    title: "Kai Nakamura",         desc: "Backend engineer",          icon: User },
  { id: "10", type: "settings", title: "General settings",     desc: "App name, timezone, locale", icon: GearSix },
  { id: "11", type: "settings", title: "Security & auth",      desc: "MFA, sessions, API keys",   icon: GearSix },
  { id: "12", type: "settings", title: "Integrations",         desc: "Connected services",        icon: GearSix },
];

const INITIAL_RECENT = ["Dashboard", "Amara Chen", "General settings"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function highlight(text: string, q: string): React.ReactNode {
  if (!q.trim()) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return <>{text.slice(0, idx)}<span className="font-bold text-tertiary-600 dark:text-tertiary-400">{text.slice(idx, idx + q.length)}</span>{text.slice(idx + q.length)}</>;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SearchSidebar() {
  const [isOpen, setIsOpen] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [tab, setTab] = React.useState<FilterTab>("all");
  const [recent, setRecent] = React.useState(INITIAL_RECENT);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const filtered = ALL_RESULTS.filter((r) => {
    const matchTab = tab === "all" || r.type === tab;
    const matchQ = !query.trim() || r.title.toLowerCase().includes(query.toLowerCase()) || r.desc.toLowerCase().includes(query.toLowerCase());
    return matchTab && matchQ;
  });

  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setIsOpen((p) => !p); }
      if (e.key === "Escape" && isOpen) setIsOpen(false);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [isOpen]);
  React.useEffect(() => { if (isOpen) setTimeout(() => inputRef.current?.focus(), 80); }, [isOpen]);

  const selectResult = (title: string) => {
    setRecent((prev) => [title, ...prev.filter((s) => s !== title)].slice(0, 5));
    setIsOpen(false); setQuery("");
  };

  return (
    <div data-testid="search-dialog" className="min-h-screen bg-primary-50 dark:bg-primary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Toggle button */}
      {!isOpen && (
        <div className="fixed top-6 left-6 z-40" style={{ animation: `fadeIn 0.3s ${SPRING} both` }}>
          <button onClick={() => setIsOpen(true)} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-primary-200/60 dark:border-primary-700/60 bg-white/70 dark:bg-primary-900/70 backdrop-blur-lg text-primary-500 dark:text-primary-400 hover:border-tertiary-300 dark:hover:border-tertiary-700 shadow-sm hover:shadow-md transition-all duration-300">
            <MagnifyingGlass weight="duotone" className="w-4 h-4" />
            <span className="text-sm">Search</span>
            <kbd className="ml-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-primary-100 dark:bg-primary-800 text-[10px] font-medium text-primary-400 dark:text-primary-500 border border-primary-200/40 dark:border-primary-700/40"><Command weight="bold" className="w-2.5 h-2.5" />K</kbd>
          </button>
        </div>
      )}

      {/* Background */}
      <div className="px-6 py-8 max-w-4xl mx-auto" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50 mb-2">Search</h1>
        <p className="text-sm text-primary-500 dark:text-primary-400">{isOpen ? "Panel is open \u2190" : "Click the button or press \u2318K to open search."}</p>
      </div>

      {/* Overlay */}
      {isOpen && <div className="fixed inset-0 bg-primary-950/20 dark:bg-primary-950/40 z-40" onClick={() => setIsOpen(false)} style={{ animation: `fadeIn 0.2s ${SPRING} both` }} />}

      {/* Panel */}
      {isOpen && (
        <div className="fixed top-0 left-0 bottom-0 w-full max-w-sm z-50 flex flex-col bg-white/95 dark:bg-primary-900/95 backdrop-blur-xl border-r border-primary-200/60 dark:border-primary-800/60 shadow-2xl shadow-primary-950/10" style={{ animation: `slideInLeft 0.4s ${SPRING} both` }}>

          {/* Header */}
          <div className="flex-shrink-0 p-5 border-b border-primary-200/60 dark:border-primary-800/60">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <MagnifyingGlass weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
                <h2 className="text-base font-semibold text-primary-900 dark:text-primary-50">Search</h2>
              </div>
              <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800/40 transition-colors duration-150">
                <X weight="bold" className="w-4 h-4" />
              </button>
            </div>

            {/* Input */}
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-primary-100/60 dark:bg-primary-800/40 border border-primary-200/40 dark:border-primary-700/40 focus-within:border-tertiary-300 dark:focus-within:border-tertiary-700 transition-colors duration-200">
              <MagnifyingGlass weight="bold" className="w-4 h-4 text-primary-400 dark:text-primary-500 flex-shrink-0" />
              <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type to search..." className="flex-1 bg-transparent text-sm text-primary-900 dark:text-primary-50 placeholder:text-primary-400 dark:placeholder:text-primary-500 outline-none" />
              {query && <button onClick={() => setQuery("")} className="text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-300 transition-colors duration-100"><X weight="bold" className="w-3.5 h-3.5" /></button>}
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 mt-3 overflow-x-auto scrollbar-none">
              <Funnel weight="duotone" className="w-3 h-3 text-primary-400 dark:text-primary-500 flex-shrink-0 mr-1" />
              {TABS.map((t) => (
                <button key={t.value} onClick={() => setTab(t.value)} className={`flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all duration-200 ${tab === t.value ? "bg-tertiary-500/15 text-tertiary-700 dark:text-tertiary-300" : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"}`}>
                  <t.icon weight="duotone" className="w-3 h-3" />{t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="py-12 text-center" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
                <MagnifyingGlass weight="thin" className="w-10 h-10 text-primary-300 dark:text-primary-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-primary-500 dark:text-primary-400">No results found</p>
                <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="p-3 space-y-1">
                {filtered.map((r, i) => {
                  const Icon = r.icon;
                  return (
                    <button key={r.id} onClick={() => selectResult(r.title)} className="w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-tertiary-500/8 dark:hover:bg-tertiary-500/10 transition-all duration-200" style={{ animation: `fadeInUp 0.3s ${SPRING} ${i * 30}ms both` }}>
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-800/60 flex items-center justify-center group-hover:bg-tertiary-500/15 dark:group-hover:bg-tertiary-500/20 transition-colors duration-200">
                        <Icon weight="duotone" className="w-4 h-4 text-primary-500 dark:text-primary-400 group-hover:text-tertiary-600 dark:group-hover:text-tertiary-400 transition-colors duration-200" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-primary-800 dark:text-primary-200 truncate">{highlight(r.title, query)}</p>
                        <p className="text-xs text-primary-400 dark:text-primary-500 truncate">{r.desc}</p>
                      </div>
                      <ArrowRight weight="bold" className="w-3.5 h-3.5 text-primary-300 dark:text-primary-600 opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent footer */}
          <div className="flex-shrink-0 border-t border-primary-200/60 dark:border-primary-800/60 p-4">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Clock weight="duotone" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">Recent searches</span>
              </div>
              {recent.length > 0 && (
                <button onClick={() => setRecent([])} className="flex items-center gap-1 text-[10px] font-medium text-primary-400 dark:text-primary-500 hover:text-warning-600 dark:hover:text-warning-400 transition-colors duration-150">
                  <Trash weight="bold" className="w-3 h-3" />Clear
                </button>
              )}
            </div>
            {recent.length === 0 ? (
              <p className="text-xs text-primary-400 dark:text-primary-500">No recent searches</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {recent.map((term) => (
                  <button key={term} onClick={() => setQuery(term)} className="px-2.5 py-1 rounded-lg bg-primary-100/60 dark:bg-primary-800/40 text-xs text-primary-600 dark:text-primary-300 hover:bg-tertiary-500/10 dark:hover:bg-tertiary-500/15 hover:text-tertiary-700 dark:hover:text-tertiary-300 border border-primary-200/40 dark:border-primary-700/30 transition-colors duration-150">{term}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
