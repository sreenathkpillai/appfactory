"use client";

import * as React from "react";
import { MagnifyingGlass, Clock, ArrowRight, X, Command, File, User, Lightning, ArrowUp, ArrowDown, ArrowElbowDownLeft, Spinner } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

type ResultGroup = "recent" | "pages" | "people" | "actions";
interface SearchResult { id: string; group: ResultGroup; title: string; desc: string; icon: typeof File; shortcut?: string }

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const KF = `
@keyframes spotlightIn{0%{opacity:0;transform:translateY(-16px) scale(0.97)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes backdropIn{0%{opacity:0}100%{opacity:1}}
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

const GROUP_META: Record<ResultGroup, { label: string; icon: typeof Clock }> = {
  recent: { label: "Recent", icon: Clock }, pages: { label: "Pages", icon: File },
  people: { label: "People", icon: User }, actions: { label: "Actions", icon: Lightning },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ALL_RESULTS: SearchResult[] = [
  { id: "r1", group: "recent",  title: "Dashboard",           desc: "Viewed 5 min ago",          icon: Clock },
  { id: "r2", group: "recent",  title: "User settings",       desc: "Viewed 1 hr ago",           icon: Clock },
  { id: "r3", group: "pages",   title: "Analytics overview",  desc: "/analytics",                 icon: File },
  { id: "r4", group: "pages",   title: "Team management",     desc: "/settings/team",             icon: File },
  { id: "r5", group: "pages",   title: "Billing & plans",     desc: "/settings/billing",          icon: File },
  { id: "r6", group: "people",  title: "Amara Chen",          desc: "Engineering lead",           icon: User },
  { id: "r7", group: "people",  title: "David Okafor",        desc: "Product designer",           icon: User },
  { id: "r8", group: "actions", title: "Create new project",  desc: "Start a blank project",      icon: Lightning, shortcut: "N" },
  { id: "r9", group: "actions", title: "Invite team member",  desc: "Send an email invitation",   icon: Lightning, shortcut: "I" },
  { id: "r10", group: "actions", title: "Toggle dark mode",   desc: "Switch appearance",           icon: Lightning, shortcut: "D" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SearchSpotlight() {
  const [open, setOpen] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const filtered = query.trim()
    ? ALL_RESULTS.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()) || r.desc.toLowerCase().includes(query.toLowerCase()))
    : ALL_RESULTS;

  const groups = (["recent", "pages", "people", "actions"] as ResultGroup[])
    .map((g) => ({ group: g, items: filtered.filter((r) => r.group === g) }))
    .filter((g) => g.items.length > 0);
  const flat = groups.flatMap((g) => g.items);

  React.useEffect(() => { if (!query.trim()) { setLoading(false); return; } setLoading(true); const t = setTimeout(() => setLoading(false), 400); return () => clearTimeout(t); }, [query]);
  React.useEffect(() => { const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setOpen((p) => !p); } }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, []);
  React.useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 50); }, [open]);
  React.useEffect(() => { setActive(0); }, [query]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % Math.max(flat.length, 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i - 1 + flat.length) % Math.max(flat.length, 1)); }
    else if (e.key === "Enter" && flat[active]) { e.preventDefault(); setOpen(false); setQuery(""); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); setQuery(""); }
  };

  if (!open) {
    return (
      <div data-testid="search-dialog" className="min-h-screen bg-primary-50 dark:bg-primary-950 flex items-center justify-center">
        <button onClick={() => setOpen(true)} className="flex items-center gap-3 px-5 py-3 rounded-2xl border border-primary-200/60 dark:border-primary-700/60 bg-white/60 dark:bg-primary-900/60 backdrop-blur-lg text-primary-500 dark:text-primary-400 hover:border-tertiary-300 dark:hover:border-tertiary-700 transition-all duration-300 shadow-sm hover:shadow-md" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
          <MagnifyingGlass weight="duotone" className="w-4 h-4" />
          <span className="text-sm">Search anything...</span>
          <kbd className="ml-4 flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-primary-100 dark:bg-primary-800 text-[10px] font-medium text-primary-500 dark:text-primary-400 border border-primary-200/60 dark:border-primary-700/40"><Command weight="bold" className="w-2.5 h-2.5" />K</kbd>
        </button>
      </div>
    );
  }

  return (
    <div data-testid="search-dialog" className="min-h-screen bg-primary-50 dark:bg-primary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Backdrop */}
      <div className="fixed inset-0 bg-primary-950/30 dark:bg-primary-950/60 backdrop-blur-sm z-50" onClick={() => { setOpen(false); setQuery(""); }} style={{ animation: `backdropIn 0.2s ${SPRING} both` }} />

      {/* Dialog */}
      <div className="fixed inset-x-0 top-[15vh] mx-auto w-full max-w-xl z-50" style={{ animation: `spotlightIn 0.35s ${SPRING} both` }}>
        <div className="mx-4 rounded-2xl border border-primary-200/60 dark:border-primary-700/50 bg-white/95 dark:bg-primary-900/95 backdrop-blur-xl shadow-2xl shadow-primary-950/10 overflow-hidden">

          {/* Input */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-primary-200/50 dark:border-primary-800/50">
            {loading ? <Spinner weight="bold" className="w-5 h-5 text-tertiary-500 animate-spin flex-shrink-0" /> : <MagnifyingGlass weight="duotone" className="w-5 h-5 text-primary-400 dark:text-primary-500 flex-shrink-0" />}
            <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKey} placeholder="Search pages, people, actions..." className="flex-1 bg-transparent text-sm text-primary-900 dark:text-primary-50 placeholder:text-primary-400 dark:placeholder:text-primary-500 outline-none" />
            <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-primary-100 dark:bg-primary-800 text-[10px] font-medium text-primary-400 dark:text-primary-500 border border-primary-200/40 dark:border-primary-700/40"><Command weight="bold" className="w-2.5 h-2.5" />K</kbd>
          </div>

          {/* Results */}
          <div className="max-h-[50vh] overflow-y-auto py-2">
            {loading && query.trim() ? (
              <div className="px-5 py-3 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3" style={{ animation: `fadeInUp 0.3s ${SPRING} ${i * 40}ms both` }}>
                    <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-800" style={{ background: "linear-gradient(90deg,transparent,var(--color-primary-200,#e5e7eb) 50%,transparent)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite" }} />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-32 rounded bg-primary-100 dark:bg-primary-800" style={{ background: "linear-gradient(90deg,transparent,var(--color-primary-200,#e5e7eb) 50%,transparent)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite" }} />
                      <div className="h-2 w-48 rounded bg-primary-100 dark:bg-primary-800" style={{ background: "linear-gradient(90deg,transparent,var(--color-primary-200,#e5e7eb) 50%,transparent)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite" }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : flat.length === 0 ? (
              <div className="py-12 text-center" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
                <MagnifyingGlass weight="thin" className="w-10 h-10 text-primary-300 dark:text-primary-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-primary-500 dark:text-primary-400">No results for &ldquo;{query}&rdquo;</p>
                <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">Try a different search term</p>
              </div>
            ) : (
              groups.map((g) => {
                const meta = GROUP_META[g.group];
                const GIcon = meta.icon;
                return (
                  <div key={g.group} className="mb-1">
                    <div className="flex items-center gap-2 px-5 py-1.5">
                      <GIcon weight="duotone" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">{meta.label}</span>
                    </div>
                    {g.items.map((result) => {
                      const fi = flat.indexOf(result);
                      const isActive = fi === active;
                      const Icon = result.icon;
                      return (
                        <button key={result.id} className={`w-full flex items-center gap-3 px-5 py-2.5 text-left transition-all duration-150 ${isActive ? "bg-tertiary-500/10 dark:bg-tertiary-500/15" : "hover:bg-primary-50 dark:hover:bg-primary-800/30"}`} onMouseEnter={() => setActive(fi)} onClick={() => { setOpen(false); setQuery(""); }} style={{ animation: `fadeInUp 0.3s ${SPRING} ${fi * 30}ms both` }}>
                          <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? "bg-tertiary-500/15 dark:bg-tertiary-500/20" : "bg-primary-100 dark:bg-primary-800/60"}`}>
                            <Icon weight="duotone" className={`w-4 h-4 ${isActive ? "text-tertiary-600 dark:text-tertiary-400" : "text-primary-500 dark:text-primary-400"}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium truncate ${isActive ? "text-tertiary-700 dark:text-tertiary-300" : "text-primary-800 dark:text-primary-200"}`}>{result.title}</p>
                            <p className="text-xs text-primary-400 dark:text-primary-500 truncate">{result.desc}</p>
                          </div>
                          {result.shortcut && <kbd className="flex-shrink-0 px-1.5 py-0.5 rounded bg-primary-100 dark:bg-primary-800 text-[10px] font-medium text-primary-400 dark:text-primary-500 border border-primary-200/40 dark:border-primary-700/40">{result.shortcut}</kbd>}
                          {isActive && <ArrowRight weight="bold" className="w-3.5 h-3.5 text-tertiary-500 dark:text-tertiary-400 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center gap-4 px-5 py-2.5 border-t border-primary-200/50 dark:border-primary-800/50 bg-primary-50/50 dark:bg-primary-900/50">
            <div className="flex items-center gap-1.5 text-[10px] text-primary-400 dark:text-primary-500"><ArrowUp weight="bold" className="w-3 h-3" /><ArrowDown weight="bold" className="w-3 h-3" /><span>Navigate</span></div>
            <div className="flex items-center gap-1.5 text-[10px] text-primary-400 dark:text-primary-500"><ArrowElbowDownLeft weight="bold" className="w-3 h-3" /><span>Select</span></div>
            <div className="flex items-center gap-1.5 text-[10px] text-primary-400 dark:text-primary-500"><span className="px-1 py-0.5 rounded bg-primary-200/60 dark:bg-primary-700/40 text-[9px] font-medium">ESC</span><span>Close</span></div>
            <div className="ml-auto text-[10px] text-primary-400 dark:text-primary-500">{flat.length} result{flat.length !== 1 ? "s" : ""}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
