"use client";

import * as React from "react";
import {
  BookmarkSimple,
  MagnifyingGlass,
  Plus,
  Trash,
  ArrowSquareOut,
  FolderOpen,
  ArrowsOutCardinal,
  Article,
  Wrench,
  VideoCamera,
  Sparkle,
  X,
  Link as LinkIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type CollectionKey = "all" | "articles" | "tools" | "videos" | "inspiration";

interface Bookmark {
  id: string;
  title: string;
  url: string;
  source: string;
  savedDate: string;
  collection: Exclude<CollectionKey, "all">;
  thumbnail: string;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Collection config                                                  */
/* ------------------------------------------------------------------ */

const COLLECTIONS: { key: CollectionKey; label: string; icon: React.ElementType }[] = [
  { key: "all", label: "All Bookmarks", icon: BookmarkSimple },
  { key: "articles", label: "Articles", icon: Article },
  { key: "tools", label: "Tools", icon: Wrench },
  { key: "videos", label: "Videos", icon: VideoCamera },
  { key: "inspiration", label: "Inspiration", icon: Sparkle },
];

const THUMBNAIL_COLORS: Record<string, string> = {
  articles: "from-primary-200 to-primary-400 dark:from-primary-700 dark:to-primary-900",
  tools: "from-secondary-200 to-secondary-400 dark:from-secondary-700 dark:to-secondary-900",
  videos: "from-tertiary-200 to-tertiary-400 dark:from-tertiary-700 dark:to-tertiary-900",
  inspiration: "from-primary-300 to-tertiary-300 dark:from-primary-800 dark:to-tertiary-800",
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_BOOKMARKS: Bookmark[] = [
  { id: "b1", title: "A Complete Guide to CSS Grid Layout", url: "https://css-tricks.com/snippets/css/complete-guide-grid/", source: "css-tricks.com", savedDate: "Mar 28", collection: "articles", thumbnail: "grid" },
  { id: "b2", title: "Linear — Plan and build products", url: "https://linear.app", source: "linear.app", savedDate: "Mar 25", collection: "tools", thumbnail: "tool" },
  { id: "b3", title: "Building a Design System from Scratch", url: "https://youtube.com/watch?v=design-sys", source: "youtube.com", savedDate: "Mar 22", collection: "videos", thumbnail: "vid" },
  { id: "b4", title: "Refactoring UI — Design Tips", url: "https://refactoringui.com", source: "refactoringui.com", savedDate: "Mar 20", collection: "inspiration", thumbnail: "insp" },
  { id: "b5", title: "React Server Components Deep Dive", url: "https://vercel.com/blog/rsc", source: "vercel.com", savedDate: "Mar 18", collection: "articles", thumbnail: "grid" },
  { id: "b6", title: "Figma — Collaborative Design Tool", url: "https://figma.com", source: "figma.com", savedDate: "Mar 15", collection: "tools", thumbnail: "tool" },
  { id: "b7", title: "The Future of Web Animation", url: "https://youtube.com/watch?v=web-anim", source: "youtube.com", savedDate: "Mar 12", collection: "videos", thumbnail: "vid" },
  { id: "b8", title: "Stripe Press — Ideas for Progress", url: "https://press.stripe.com", source: "press.stripe.com", savedDate: "Mar 10", collection: "inspiration", thumbnail: "insp" },
  { id: "b9", title: "TypeScript 5.4 Release Notes", url: "https://devblogs.microsoft.com/typescript/ts-5-4", source: "devblogs.microsoft.com", savedDate: "Mar 8", collection: "articles", thumbnail: "grid" },
  { id: "b10", title: "Railway — Infrastructure Platform", url: "https://railway.app", source: "railway.app", savedDate: "Mar 5", collection: "tools", thumbnail: "tool" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function BookmarksGrid() {
  const [activeCollection, setActiveCollection] = React.useState<CollectionKey>("all");
  const [search, setSearch] = React.useState("");
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [hoveredCard, setHoveredCard] = React.useState<string | null>(null);

  const filtered = DEMO_BOOKMARKS.filter((b) => {
    const matchesCollection = activeCollection === "all" || b.collection === activeCollection;
    const matchesSearch =
      !search ||
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.url.toLowerCase().includes(search.toLowerCase());
    return matchesCollection && matchesSearch;
  });

  const counts = DEMO_BOOKMARKS.reduce<Record<string, number>>((acc, b) => {
    acc[b.collection] = (acc[b.collection] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex h-full min-h-screen bg-primary-50/40 dark:bg-primary-950/60">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* ---- Sidebar ---- */}
      <aside className="w-60 shrink-0 border-r border-primary-200/60 dark:border-primary-800/40 bg-white/70 dark:bg-primary-950/80 backdrop-blur-sm p-4 flex flex-col gap-1">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500 mb-3 px-2">
          Collections
        </h2>
        {COLLECTIONS.map((col) => {
          const Icon = col.icon;
          const count = col.key === "all" ? DEMO_BOOKMARKS.length : (counts[col.key] || 0);
          const isActive = activeCollection === col.key;
          return (
            <button
              key={col.key}
              onClick={() => setActiveCollection(col.key)}
              aria-label={`Filter by ${col.label}`}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300",
                SPRING,
                isActive
                  ? "bg-primary-100 dark:bg-primary-800/60 text-primary-900 dark:text-primary-100 shadow-sm shadow-primary-200/40 dark:shadow-primary-900/40"
                  : "text-primary-600 dark:text-primary-400 hover:bg-primary-100/60 dark:hover:bg-primary-800/30"
              )}
            >
              <Icon size={18} weight={isActive ? "fill" : "regular"} />
              <span className="flex-1 text-left">{col.label}</span>
              <span className={cn(
                "text-xs tabular-nums min-w-[1.25rem] text-center rounded-full px-1.5 py-0.5",
                isActive
                  ? "bg-primary-200/70 dark:bg-primary-700/60 text-primary-700 dark:text-primary-300"
                  : "text-primary-400 dark:text-primary-500"
              )}>
                {count}
              </span>
            </button>
          );
        })}
      </aside>

      {/* ---- Main ---- */}
      <main className="flex-1 p-6 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlass
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400 dark:text-primary-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bookmarks..."
              aria-label="Search bookmarks"
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900/60 text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/50 dark:focus-visible:ring-primary-500/50 transition-shadow"
            />
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            aria-label="Add bookmark"
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
              "bg-primary-600 dark:bg-primary-500 text-white hover:bg-primary-700 dark:hover:bg-primary-400",
              "shadow-md shadow-primary-600/20 dark:shadow-primary-400/20",
              "active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary-400/50"
            )}
          >
            <Plus size={16} weight="bold" />
            Add Bookmark
          </button>
        </div>

        {/* Add form */}
        {showAddForm && (
          <div
            className="mb-6 flex items-center gap-3 p-4 rounded-xl border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900/60 shadow-sm shadow-primary-200/30 dark:shadow-primary-900/30"
            style={{ animation: `fadeInScale 0.3s ${SPRING} both` }}
          >
            <LinkIcon size={18} className="text-primary-400 dark:text-primary-500 shrink-0" />
            <input
              type="url"
              placeholder="Paste a URL to bookmark..."
              aria-label="Bookmark URL"
              className="flex-1 bg-transparent text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none"
            />
            <button
              onClick={() => setShowAddForm(false)}
              aria-label="Cancel"
              className="p-1 rounded-md hover:bg-primary-100 dark:hover:bg-primary-800 text-primary-400 dark:text-primary-500 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Grid */}
        {filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 text-center"
            style={{ animation: `fadeInScale 0.4s ${SPRING} both` }}
          >
            <FolderOpen size={48} className="text-primary-300 dark:text-primary-600 mb-3" />
            <p className="text-primary-500 dark:text-primary-400 text-sm font-medium">No bookmarks found</p>
            <p className="text-primary-400 dark:text-primary-500 text-xs mt-1">
              {search ? "Try a different search term" : "Add your first bookmark to get started"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((bookmark, i) => (
              <div
                key={bookmark.id}
                className="group relative rounded-xl border border-primary-200/70 dark:border-primary-700/50 bg-white dark:bg-primary-900/50 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary-200/40 dark:hover:shadow-primary-900/40 active:scale-[0.98]"
                style={{ animation: `fadeInUp 0.4s ${SPRING} ${i * 60}ms both` }}
                onMouseEnter={() => setHoveredCard(bookmark.id)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                {/* Thumbnail placeholder */}
                <div
                  className={cn(
                    "h-32 bg-gradient-to-br relative",
                    THUMBNAIL_COLORS[bookmark.collection]
                  )}
                >
                  <ArrowsOutCardinal
                    size={14}
                    className="absolute top-2 right-2 text-white/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab"
                  />
                  {/* Hover overlay */}
                  <div
                    className={cn(
                      "absolute inset-0 bg-primary-900/60 dark:bg-primary-950/70 flex items-center justify-center gap-3 transition-opacity duration-200",
                      hoveredCard === bookmark.id ? "opacity-100" : "opacity-0 pointer-events-none"
                    )}
                  >
                    <button
                      aria-label="Open bookmark"
                      className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors focus-visible:ring-2 focus-visible:ring-white/50"
                    >
                      <ArrowSquareOut size={18} />
                    </button>
                    <button
                      aria-label="Remove bookmark"
                      className="p-2 rounded-lg bg-white/20 hover:bg-red-500/60 text-white transition-colors focus-visible:ring-2 focus-visible:ring-white/50"
                    >
                      <Trash size={18} />
                    </button>
                    <button
                      aria-label="Move to collection"
                      className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors focus-visible:ring-2 focus-visible:ring-white/50"
                    >
                      <FolderOpen size={18} />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-3.5">
                  <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-100 line-clamp-2 leading-snug mb-1.5">
                    {bookmark.title}
                  </h3>
                  <p className="text-xs text-primary-400 dark:text-primary-500 truncate mb-2">
                    {bookmark.source}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-primary-400 dark:text-primary-500">
                      {bookmark.savedDate}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] px-2 py-0.5 rounded-full font-medium capitalize",
                        "bg-primary-100 dark:bg-primary-800/60 text-primary-600 dark:text-primary-300"
                      )}
                    >
                      {bookmark.collection}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
