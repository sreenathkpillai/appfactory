"use client";

import * as React from "react";
import { MagnifyingGlass, Clock, ArrowRight, X, Command, File, User, Lightning, Star } from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

type ResultType = "recent" | "suggested" | "page" | "action";
interface SearchResult { id: string; type: ResultType; title: string; desc: string; icon: typeof File }

const SPRING = "cubic-bezier(0.16,1,0.3,1)";
const KF = `
@keyframes fadeInDown{0%{opacity:0;transform:translateY(-6px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const RECENT: SearchResult[] = [
  { id: "r1", type: "recent", title: "Dashboard", desc: "Viewed 5 min ago", icon: Clock },
  { id: "r2", type: "recent", title: "User settings", desc: "Viewed 1 hr ago", icon: Clock },
  { id: "r3", type: "recent", title: "Team management", desc: "Viewed yesterday", icon: Clock },
];
const SUGGESTED: SearchResult[] = [
  { id: "s1", type: "suggested", title: "Analytics overview", desc: "Trending this week", icon: Star },
  { id: "s2", type: "suggested", title: "Amara Chen", desc: "Frequently visited", icon: Star },
];
const PAGES: SearchResult[] = [
  { id: "1", type: "page", title: "Dashboard", desc: "/dashboard", icon: File },
  { id: "2", type: "page", title: "Analytics overview", desc: "/analytics", icon: File },
  { id: "3", type: "page", title: "Team management", desc: "/settings/team", icon: File },
  { id: "4", type: "page", title: "Billing & plans", desc: "/settings/billing", icon: File },
  { id: "5", type: "page", title: "Notifications center", desc: "/notifications", icon: File },
  { id: "6", type: "page", title: "Amara Chen", desc: "Engineering lead", icon: User },
  { id: "7", type: "page", title: "David Okafor", desc: "Product designer", icon: User },
  { id: "8", type: "page", title: "Priya Sharma", desc: "Frontend engineer", icon: User },
];
const ACTIONS: SearchResult[] = [
  { id: "q1", type: "action", title: "Create new project", desc: "Start a blank project", icon: Lightning },
  { id: "q2", type: "action", title: "Invite team member", desc: "Send an email invitation", icon: Lightning },
  { id: "q3", type: "action", title: "Toggle dark mode", desc: "Switch appearance", icon: Lightning },
];

/* ------------------------------------------------------------------ */
/*  Row component                                                      */
/* ------------------------------------------------------------------ */

function Row({ r, active, idx, onHover, onSelect }: { r: SearchResult; active: boolean; idx: number; onHover: () => void; onSelect: () => void }) {
  const Icon = r.icon;
  return (
    <button
      className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-all duration-150 ${active ? "bg-tertiary-500/10 dark:bg-tertiary-500/15" : "hover:bg-primary-50 dark:hover:bg-primary-800/30"}`}
      onMouseEnter={onHover} onClick={onSelect}
      style={{ animation: `fadeInUp 0.25s ${SPRING} ${idx * 25}ms both` }}
    >
      <Icon weight="duotone" className={`w-4 h-4 flex-shrink-0 ${active ? "text-tertiary-500" : "text-primary-400 dark:text-primary-500"}`} />
      <span className={`text-sm truncate ${active ? "text-tertiary-700 dark:text-tertiary-300 font-medium" : "text-primary-700 dark:text-primary-300"}`}>{r.title}</span>
      <span className="ml-auto text-xs text-primary-400 dark:text-primary-500 truncate">{r.desc}</span>
      {active && <ArrowRight weight="bold" className="w-3 h-3 text-tertiary-500 flex-shrink-0" />}
    </button>
  );
}

function SectionLabel({ icon: Icon, label }: { icon: typeof Clock; label: string }) {
  return (
    <div className="px-4 py-1.5 flex items-center gap-1.5">
      <Icon weight="duotone" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
      <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SearchInline() {
  const [expanded, setExpanded] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(-1);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const searchHits = query.trim() ? PAGES.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()) || r.desc.toLowerCase().includes(query.toLowerCase())) : [];
  const dropItems: SearchResult[] = query.trim() ? searchHits : [...RECENT, ...SUGGESTED];
  const allItems = [...dropItems, ...ACTIONS];

  const collapse = () => { setExpanded(false); setQuery(""); setActive(-1); };

  React.useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setExpanded(true); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  React.useEffect(() => { if (expanded) setTimeout(() => inputRef.current?.focus(), 100); }, [expanded]);
  React.useEffect(() => {
    if (!expanded) return;
    const h = (e: MouseEvent) => { if (containerRef.current && !containerRef.current.contains(e.target as Node)) collapse(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [expanded]);
  React.useEffect(() => { setActive(-1); }, [query]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, allItems.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, -1)); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); collapse(); }
    else if (e.key === "Escape") { e.preventDefault(); collapse(); }
  };

  return (
    <div data-testid="search-dialog" className="min-h-screen bg-primary-50 dark:bg-primary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <nav className="sticky top-0 z-30 flex items-center justify-between px-6 h-16 border-b border-primary-200/60 dark:border-primary-800/60 bg-white/80 dark:bg-primary-900/80 backdrop-blur-xl">
        <span className="text-sm font-semibold text-primary-900 dark:text-primary-50">App Factory</span>

        <div ref={containerRef} className="relative">
          {!expanded ? (
            <button onClick={() => setExpanded(true)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-primary-200/60 dark:border-primary-700/60 bg-primary-50/60 dark:bg-primary-800/40 text-primary-400 dark:text-primary-500 hover:border-tertiary-300 dark:hover:border-tertiary-700 hover:text-tertiary-600 dark:hover:text-tertiary-400 transition-all duration-300" style={{ animation: `scaleIn 0.3s ${SPRING} both` }}>
              <MagnifyingGlass weight="duotone" className="w-4 h-4" />
              <span className="text-xs hidden sm:inline">Search...</span>
              <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-primary-100 dark:bg-primary-800 text-[10px] font-medium text-primary-400 dark:text-primary-500 border border-primary-200/40 dark:border-primary-700/40"><Command weight="bold" className="w-2.5 h-2.5" />K</kbd>
            </button>
          ) : (
            <div className="w-80 sm:w-96" style={{ animation: `scaleIn 0.25s ${SPRING} both` }}>
              <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-tertiary-300 dark:border-tertiary-700 bg-white dark:bg-primary-900 shadow-lg shadow-tertiary-500/5">
                <MagnifyingGlass weight="bold" className="w-4 h-4 text-tertiary-500 dark:text-tertiary-400 flex-shrink-0" />
                <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKey} placeholder="Search pages, people, actions..." className="flex-1 bg-transparent text-sm text-primary-900 dark:text-primary-50 placeholder:text-primary-400 dark:placeholder:text-primary-500 outline-none" />
                <button onClick={collapse} className="text-primary-400 hover:text-primary-600 dark:text-primary-500 dark:hover:text-primary-300 transition-colors duration-100"><X weight="bold" className="w-3.5 h-3.5" /></button>
              </div>

              {/* Dropdown */}
              <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-primary-200/60 dark:border-primary-700/50 bg-white/95 dark:bg-primary-900/95 backdrop-blur-xl shadow-2xl shadow-primary-950/10 overflow-hidden" style={{ animation: `fadeInDown 0.25s ${SPRING} both` }}>
                <div className="max-h-72 overflow-y-auto py-2">
                  {!query.trim() && (
                    <>
                      <SectionLabel icon={Clock} label="Recent" />
                      {RECENT.map((r, i) => <Row key={r.id} r={r} active={active === i} idx={i} onHover={() => setActive(i)} onSelect={collapse} />)}
                      <SectionLabel icon={Star} label="Suggested" />
                      {SUGGESTED.map((r, i) => { const fi = RECENT.length + i; return <Row key={r.id} r={r} active={active === fi} idx={fi} onHover={() => setActive(fi)} onSelect={collapse} />; })}
                    </>
                  )}
                  {query.trim() && searchHits.length === 0 && (
                    <div className="py-8 text-center" style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}>
                      <MagnifyingGlass weight="thin" className="w-8 h-8 text-primary-300 dark:text-primary-600 mx-auto mb-2" />
                      <p className="text-sm text-primary-500 dark:text-primary-400">No results for &ldquo;{query}&rdquo;</p>
                    </div>
                  )}
                  {query.trim() && searchHits.length > 0 && (
                    <>
                      <SectionLabel icon={MagnifyingGlass} label="Results" />
                      {searchHits.map((r, i) => <Row key={r.id} r={r} active={active === i} idx={i} onHover={() => setActive(i)} onSelect={collapse} />)}
                    </>
                  )}
                </div>

                {/* Quick actions footer */}
                <div className="border-t border-primary-200/50 dark:border-primary-800/50 bg-primary-50/50 dark:bg-primary-900/50 py-2">
                  <SectionLabel icon={Lightning} label="Quick actions" />
                  {ACTIONS.map((a, i) => { const fi = dropItems.length + i; return <Row key={a.id} r={a} active={active === fi} idx={fi} onHover={() => setActive(fi)} onSelect={collapse} />; })}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="w-8 h-8 rounded-full bg-secondary-200 dark:bg-secondary-800" />
      </nav>

      <div className="px-6 py-8 max-w-4xl mx-auto" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50 mb-2">Search</h1>
        <p className="text-sm text-primary-500 dark:text-primary-400">Click the search icon in the nav bar or press {"\u2318"}K to search.</p>
      </div>
    </div>
  );
}
