"use client";

import * as React from "react";
import {
  BookmarkSimple,
  MagnifyingGlass,
  CaretDown,
  CaretRight,
  CheckSquare,
  Square,
  ArrowSquareOut,
  Copy,
  FolderOpen,
  Trash,
  PencilSimple,
  DotsSixVertical,
  SortAscending,
  Export,
  DownloadSimple,
  Check,
  Globe,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type SortMode = "date" | "alpha" | "visited";
type CollectionKey = "articles" | "tools" | "videos" | "inspiration";

interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  domain: string;
  dateAdded: string;
  tags: string[];
  collection: CollectionKey;
  visits: number;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.97)}100%{opacity:1;transform:scale(1)}}
@keyframes slideIn{0%{opacity:0;transform:translateX(-8px)}100%{opacity:1;transform:translateX(0)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_BOOKMARKS: BookmarkItem[] = [
  { id: "a1", title: "A Complete Guide to Flexbox", url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/", domain: "css-tricks.com", dateAdded: "2026-03-28", tags: ["css", "layout"], collection: "articles", visits: 24 },
  { id: "a2", title: "Understanding React Server Components", url: "https://vercel.com/blog/understanding-rsc", domain: "vercel.com", dateAdded: "2026-03-25", tags: ["react", "rsc"], collection: "articles", visits: 18 },
  { id: "a3", title: "The Pragmatic Engineer Newsletter", url: "https://blog.pragmaticengineer.com", domain: "blog.pragmaticengineer.com", dateAdded: "2026-03-20", tags: ["engineering"], collection: "articles", visits: 31 },
  { id: "t1", title: "Linear — Issue Tracking", url: "https://linear.app", domain: "linear.app", dateAdded: "2026-03-22", tags: ["pm", "issues"], collection: "tools", visits: 42 },
  { id: "t2", title: "Excalidraw — Virtual Whiteboard", url: "https://excalidraw.com", domain: "excalidraw.com", dateAdded: "2026-03-18", tags: ["drawing", "diagrams"], collection: "tools", visits: 15 },
  { id: "t3", title: "Warp — The Terminal for Teams", url: "https://warp.dev", domain: "warp.dev", dateAdded: "2026-03-12", tags: ["terminal", "dev"], collection: "tools", visits: 9 },
  { id: "v1", title: "Designing for Accessibility", url: "https://youtube.com/watch?v=a11y-talk", domain: "youtube.com", dateAdded: "2026-03-15", tags: ["a11y", "design"], collection: "videos", visits: 7 },
  { id: "v2", title: "Building a Compiler in Rust", url: "https://youtube.com/watch?v=rust-compiler", domain: "youtube.com", dateAdded: "2026-03-10", tags: ["rust", "compilers"], collection: "videos", visits: 5 },
  { id: "i1", title: "Stripe Press — Ideas for Progress", url: "https://press.stripe.com", domain: "press.stripe.com", dateAdded: "2026-03-14", tags: ["design", "publishing"], collection: "inspiration", visits: 12 },
  { id: "i2", title: "Cosmos — Astronomy Picture of the Day", url: "https://apod.nasa.gov", domain: "apod.nasa.gov", dateAdded: "2026-03-08", tags: ["space", "photography"], collection: "inspiration", visits: 20 },
];

const COLLECTION_LABELS: Record<CollectionKey, string> = {
  articles: "Articles",
  tools: "Tools",
  videos: "Videos",
  inspiration: "Inspiration",
};

const SORT_LABELS: Record<SortMode, string> = {
  date: "Date Added",
  alpha: "Alphabetical",
  visited: "Most Visited",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function BookmarksList() {
  const [search, setSearch] = React.useState("");
  const [sortMode, setSortMode] = React.useState<SortMode>("date");
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({});
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [showSortMenu, setShowSortMenu] = React.useState(false);

  const filtered = DEMO_BOOKMARKS.filter(
    (b) =>
      !search ||
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.url.toLowerCase().includes(search.toLowerCase()) ||
      b.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortMode === "alpha") return a.title.localeCompare(b.title);
    if (sortMode === "visited") return b.visits - a.visits;
    return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
  });

  const grouped = sorted.reduce<Record<CollectionKey, BookmarkItem[]>>((acc, b) => {
    if (!acc[b.collection]) acc[b.collection] = [];
    acc[b.collection].push(b);
    return acc;
  }, {} as Record<CollectionKey, BookmarkItem[]>);

  const toggleCollapse = (key: string) =>
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((b) => b.id)));
  };

  const handleCopy = (url: string, id: string) => {
    void navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const startEdit = (bookmark: BookmarkItem) => {
    setEditingId(bookmark.id);
    setEditTitle(bookmark.title);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <div className="min-h-screen bg-primary-50/40 dark:bg-primary-950/60 p-6">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center gap-3 mb-4">
          <BookmarkSimple size={22} weight="fill" className="text-primary-600 dark:text-primary-400" />
          <h1 className="text-lg font-bold text-primary-900 dark:text-primary-100">Bookmarks</h1>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <MagnifyingGlass
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400 dark:text-primary-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bookmarks..."
              aria-label="Search bookmarks"
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900/60 text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/50 transition-shadow"
            />
          </div>

          {/* Bulk select */}
          <button
            onClick={selectAll}
            aria-label={selected.size === filtered.length ? "Deselect all" : "Select all"}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-800/40 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
          >
            {selected.size === filtered.length && filtered.length > 0 ? (
              <CheckSquare size={14} weight="fill" />
            ) : (
              <Square size={14} />
            )}
            {selected.size > 0 ? `${selected.size} selected` : "Select"}
          </button>

          {/* Sort */}
          <div className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              aria-label="Sort bookmarks"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-800/40 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
            >
              <SortAscending size={14} />
              {SORT_LABELS[sortMode]}
              <CaretDown size={12} />
            </button>
            {showSortMenu && (
              <div
                className="absolute right-0 top-full mt-1 z-20 w-40 py-1 rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900 shadow-lg shadow-primary-200/30 dark:shadow-primary-950/50"
                style={{ animation: `fadeInScale 0.2s ${SPRING} both` }}
              >
                {(Object.keys(SORT_LABELS) as SortMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => { setSortMode(mode); setShowSortMenu(false); }}
                    className={cn(
                      "w-full text-left px-3 py-1.5 text-xs transition-colors",
                      sortMode === mode
                        ? "bg-primary-100 dark:bg-primary-800 text-primary-900 dark:text-primary-100 font-medium"
                        : "text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-800/50"
                    )}
                  >
                    {SORT_LABELS[mode]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Import / Export */}
          <button
            aria-label="Import bookmarks"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-800/40 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
          >
            <DownloadSimple size={14} />
            Import
          </button>
          <button
            aria-label="Export bookmarks"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-800/40 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
          >
            <Export size={14} />
            Export
          </button>
        </div>
      </div>

      {/* Grouped list */}
      <div className="max-w-4xl mx-auto space-y-2">
        {(Object.keys(COLLECTION_LABELS) as CollectionKey[]).map((key) => {
          const items = grouped[key];
          if (!items || items.length === 0) return null;
          const isCollapsed = collapsed[key];

          return (
            <div
              key={key}
              className="rounded-xl border border-primary-200/70 dark:border-primary-700/50 bg-white dark:bg-primary-900/50 overflow-hidden"
              style={{ animation: `fadeInUp 0.35s ${SPRING} both` }}
            >
              {/* Section header */}
              <button
                onClick={() => toggleCollapse(key)}
                aria-label={`${isCollapsed ? "Expand" : "Collapse"} ${COLLECTION_LABELS[key]}`}
                className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-primary-50/60 dark:hover:bg-primary-800/20 transition-colors"
              >
                {isCollapsed ? (
                  <CaretRight size={14} className="text-primary-400 dark:text-primary-500" />
                ) : (
                  <CaretDown size={14} className="text-primary-400 dark:text-primary-500" />
                )}
                <span className="text-sm font-semibold text-primary-800 dark:text-primary-200">
                  {COLLECTION_LABELS[key]}
                </span>
                <span className="text-xs text-primary-400 dark:text-primary-500 tabular-nums">
                  {items.length}
                </span>
              </button>

              {/* Items */}
              {!isCollapsed && (
                <div className="divide-y divide-primary-100 dark:divide-primary-800/50">
                  {items.map((bookmark, i) => (
                    <div
                      key={bookmark.id}
                      className="group flex items-center gap-3 px-4 py-2.5 hover:bg-primary-50/60 dark:hover:bg-primary-800/20 transition-colors"
                      style={{ animation: `slideIn 0.3s ${SPRING} ${i * 40}ms both` }}
                    >
                      {/* Drag handle */}
                      <DotsSixVertical
                        size={14}
                        className="text-primary-300 dark:text-primary-600 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab shrink-0"
                      />

                      {/* Checkbox */}
                      <button
                        onClick={() => toggleSelect(bookmark.id)}
                        aria-label={`Select ${bookmark.title}`}
                        className="shrink-0 focus-visible:ring-2 focus-visible:ring-primary-400/50 rounded"
                      >
                        {selected.has(bookmark.id) ? (
                          <CheckSquare size={16} weight="fill" className="text-primary-600 dark:text-primary-400" />
                        ) : (
                          <Square size={16} className="text-primary-300 dark:text-primary-600" />
                        )}
                      </button>

                      {/* Favicon placeholder */}
                      <Globe size={14} className="text-primary-400 dark:text-primary-500 shrink-0" />

                      {/* Title / URL */}
                      <div className="flex-1 min-w-0">
                        {editingId === bookmark.id ? (
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onBlur={() => setEditingId(null)}
                            onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") setEditingId(null); }}
                            aria-label="Edit bookmark title"
                            autoFocus
                            className="w-full text-sm font-medium text-primary-900 dark:text-primary-100 bg-primary-50 dark:bg-primary-800 rounded px-1.5 py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/50"
                          />
                        ) : (
                          <button
                            onClick={() => startEdit(bookmark)}
                            className="text-sm font-medium text-primary-800 dark:text-primary-200 hover:text-primary-600 dark:hover:text-primary-300 truncate block max-w-full text-left focus-visible:ring-2 focus-visible:ring-primary-400/50 rounded"
                            aria-label={`Edit title: ${bookmark.title}`}
                          >
                            {bookmark.title}
                          </button>
                        )}
                        <p className="text-xs text-primary-400 dark:text-primary-500 truncate">
                          {bookmark.url}
                        </p>
                      </div>

                      {/* Tags */}
                      <div className="hidden md:flex items-center gap-1 shrink-0">
                        {bookmark.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] px-1.5 py-0.5 rounded-full bg-secondary-100 dark:bg-secondary-800/40 text-secondary-600 dark:text-secondary-300 font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Date */}
                      <span className="hidden sm:block text-[11px] text-primary-400 dark:text-primary-500 tabular-nums shrink-0 w-16 text-right">
                        {formatDate(bookmark.dateAdded)}
                      </span>

                      {/* Actions */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          aria-label="Open link"
                          className="p-1.5 rounded-md hover:bg-primary-100 dark:hover:bg-primary-800 text-primary-400 dark:text-primary-500 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
                        >
                          <ArrowSquareOut size={14} />
                        </button>
                        <button
                          onClick={() => handleCopy(bookmark.url, bookmark.id)}
                          aria-label="Copy link"
                          className="p-1.5 rounded-md hover:bg-primary-100 dark:hover:bg-primary-800 text-primary-400 dark:text-primary-500 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
                        >
                          {copiedId === bookmark.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                        </button>
                        <button
                          aria-label="Move to collection"
                          className="p-1.5 rounded-md hover:bg-primary-100 dark:hover:bg-primary-800 text-primary-400 dark:text-primary-500 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
                        >
                          <FolderOpen size={14} />
                        </button>
                        <button
                          aria-label="Delete bookmark"
                          className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 text-primary-400 dark:text-primary-500 hover:text-red-500 dark:hover:text-red-400 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
