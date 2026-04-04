"use client";

import * as React from "react";
import {
  BookmarkSimple,
  Plus,
  PushPin,
  ArrowsOutCardinal,
  Link as LinkIcon,
  DotsThree,
  X,
  Tag,
  Globe,
  Check,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface BoardCard {
  id: string;
  title: string;
  url: string;
  domain: string;
  tags: string[];
  pinned: boolean;
  thumbnail: boolean;
}

interface BoardColumn {
  id: string;
  label: string;
  color: string;
  cards: BoardCard[];
}

type ColorOption = { name: string; dot: string; value: string };

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes slideRight{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}`;

/* ------------------------------------------------------------------ */
/*  Color palette for columns                                          */
/* ------------------------------------------------------------------ */

const COLUMN_COLORS: ColorOption[] = [
  { name: "Blue", dot: "bg-primary-500", value: "primary" },
  { name: "Teal", dot: "bg-secondary-500", value: "secondary" },
  { name: "Amber", dot: "bg-tertiary-500", value: "tertiary" },
  { name: "Rose", dot: "bg-rose-500", value: "rose" },
  { name: "Green", dot: "bg-emerald-500", value: "emerald" },
];

const COLOR_BORDERS: Record<string, string> = {
  primary: "border-t-primary-400 dark:border-t-primary-500",
  secondary: "border-t-secondary-400 dark:border-t-secondary-500",
  tertiary: "border-t-tertiary-400 dark:border-t-tertiary-500",
  rose: "border-t-rose-400 dark:border-t-rose-500",
  emerald: "border-t-emerald-400 dark:border-t-emerald-500",
};

const COLOR_DOTS: Record<string, string> = {
  primary: "bg-primary-500",
  secondary: "bg-secondary-500",
  tertiary: "bg-tertiary-500",
  rose: "bg-rose-500",
  emerald: "bg-emerald-500",
};

const COLOR_BADGES: Record<string, string> = {
  primary: "bg-primary-100 dark:bg-primary-800/50 text-primary-700 dark:text-primary-300",
  secondary: "bg-secondary-100 dark:bg-secondary-800/50 text-secondary-700 dark:text-secondary-300",
  tertiary: "bg-tertiary-100 dark:bg-tertiary-800/50 text-tertiary-700 dark:text-tertiary-300",
  rose: "bg-rose-100 dark:bg-rose-800/50 text-rose-700 dark:text-rose-300",
  emerald: "bg-emerald-100 dark:bg-emerald-800/50 text-emerald-700 dark:text-emerald-300",
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const INITIAL_COLUMNS: BoardColumn[] = [
  {
    id: "col-read",
    label: "Reading List",
    color: "primary",
    cards: [
      { id: "r1", title: "The Art of Readable Code", url: "https://learning.oreilly.com/readable-code", domain: "learning.oreilly.com", tags: ["book", "clean-code"], pinned: true, thumbnail: true },
      { id: "r2", title: "Designing Data-Intensive Applications", url: "https://dataintensive.net", domain: "dataintensive.net", tags: ["book", "systems"], pinned: false, thumbnail: true },
      { id: "r3", title: "Web Platform Baseline 2026", url: "https://web.dev/baseline", domain: "web.dev", tags: ["standards"], pinned: false, thumbnail: false },
    ],
  },
  {
    id: "col-tools",
    label: "Dev Tools",
    color: "secondary",
    cards: [
      { id: "t1", title: "Raycast — Productivity Launcher", url: "https://raycast.com", domain: "raycast.com", tags: ["productivity"], pinned: true, thumbnail: true },
      { id: "t2", title: "Arc Browser", url: "https://arc.net", domain: "arc.net", tags: ["browser"], pinned: false, thumbnail: true },
      { id: "t3", title: "Warp — Next-Gen Terminal", url: "https://warp.dev", domain: "warp.dev", tags: ["terminal", "dev"], pinned: false, thumbnail: false },
      { id: "t4", title: "Fig — Terminal Autocomplete", url: "https://fig.io", domain: "fig.io", tags: ["terminal"], pinned: false, thumbnail: false },
    ],
  },
  {
    id: "col-design",
    label: "Design Refs",
    color: "tertiary",
    cards: [
      { id: "d1", title: "Godly — Design Inspiration", url: "https://godly.website", domain: "godly.website", tags: ["gallery", "inspiration"], pinned: true, thumbnail: true },
      { id: "d2", title: "Typewolf — Font Recommendations", url: "https://typewolf.com", domain: "typewolf.com", tags: ["typography"], pinned: false, thumbnail: true },
    ],
  },
  {
    id: "col-learn",
    label: "Learning",
    color: "rose",
    cards: [
      { id: "l1", title: "Rust by Example", url: "https://doc.rust-lang.org/rust-by-example/", domain: "doc.rust-lang.org", tags: ["rust", "tutorial"], pinned: false, thumbnail: false },
      { id: "l2", title: "Three.js Journey", url: "https://threejs-journey.com", domain: "threejs-journey.com", tags: ["3d", "webgl"], pinned: true, thumbnail: true },
      { id: "l3", title: "Brilliant — Math & CS", url: "https://brilliant.org", domain: "brilliant.org", tags: ["math", "cs"], pinned: false, thumbnail: false },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function BookmarksBoard() {
  const [columns, setColumns] = React.useState<BoardColumn[]>(INITIAL_COLUMNS);
  const [activeQuickAdd, setActiveQuickAdd] = React.useState<string | null>(null);
  const [colorPickerCol, setColorPickerCol] = React.useState<string | null>(null);
  const [showNewColumn, setShowNewColumn] = React.useState(false);
  const [newColumnName, setNewColumnName] = React.useState("");
  const [dragOverCol, setDragOverCol] = React.useState<string | null>(null);

  const togglePin = (colId: string, cardId: string) => {
    setColumns((prev) =>
      prev.map((col) => {
        if (col.id !== colId) return col;
        const updated = col.cards.map((c) =>
          c.id === cardId ? { ...c, pinned: !c.pinned } : c
        );
        return { ...col, cards: updated.sort((a, b) => (a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1)) };
      })
    );
  };

  const changeColor = (colId: string, color: string) => {
    setColumns((prev) =>
      prev.map((col) => (col.id === colId ? { ...col, color } : col))
    );
    setColorPickerCol(null);
  };

  const addColumn = () => {
    if (!newColumnName.trim()) return;
    const id = `col-${Date.now()}`;
    setColumns((prev) => [
      ...prev,
      { id, label: newColumnName.trim(), color: "emerald", cards: [] },
    ]);
    setNewColumnName("");
    setShowNewColumn(false);
  };

  const sortedCards = (cards: BoardCard[]) =>
    [...cards].sort((a, b) => (a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1));

  return (
    <div className="min-h-screen bg-primary-50/40 dark:bg-primary-950/60 p-6">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <BookmarkSimple size={22} weight="fill" className="text-primary-600 dark:text-primary-400" />
          <h1 className="text-lg font-bold text-primary-900 dark:text-primary-100">Collections Board</h1>
        </div>
        <button
          onClick={() => setShowNewColumn(true)}
          aria-label="Add new collection"
          className={cn(
            "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
            "bg-primary-600 dark:bg-primary-500 text-white hover:bg-primary-700 dark:hover:bg-primary-400",
            "shadow-md shadow-primary-600/20 dark:shadow-primary-400/20",
            "active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary-400/50"
          )}
        >
          <Plus size={16} weight="bold" />
          New Collection
        </button>
      </div>

      {/* Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6">
        {columns.map((col, colIdx) => (
          <div
            key={col.id}
            className={cn(
              "w-72 shrink-0 flex flex-col rounded-xl border-t-[3px] border border-primary-200/70 dark:border-primary-700/50 bg-white/80 dark:bg-primary-900/50 backdrop-blur-sm overflow-hidden transition-all duration-200",
              COLOR_BORDERS[col.color] || COLOR_BORDERS.primary,
              dragOverCol === col.id && "ring-2 ring-primary-400/40 dark:ring-primary-500/40"
            )}
            style={{ animation: `slideRight 0.4s ${SPRING} ${colIdx * 80}ms both` }}
            onDragOver={(e) => { e.preventDefault(); setDragOverCol(col.id); }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={() => setDragOverCol(null)}
          >
            {/* Column header */}
            <div className="flex items-center gap-2 px-3 py-3 border-b border-primary-100 dark:border-primary-800/40">
              <div className="relative">
                <button
                  onClick={() => setColorPickerCol(colorPickerCol === col.id ? null : col.id)}
                  aria-label={`Change ${col.label} column color`}
                  className={cn(
                    "w-3 h-3 rounded-full shrink-0 transition-transform hover:scale-125 focus-visible:ring-2 focus-visible:ring-primary-400/50",
                    COLOR_DOTS[col.color] || COLOR_DOTS.primary
                  )}
                />
                {/* Color picker dropdown */}
                {colorPickerCol === col.id && (
                  <div
                    className="absolute top-6 left-0 z-30 flex items-center gap-1.5 p-2 rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900 shadow-lg shadow-primary-200/30 dark:shadow-primary-950/50"
                    style={{ animation: `fadeInScale 0.2s ${SPRING} both` }}
                  >
                    {COLUMN_COLORS.map((c) => (
                      <button
                        key={c.value}
                        onClick={() => changeColor(col.id, c.value)}
                        aria-label={`Set color to ${c.name}`}
                        className={cn(
                          "w-5 h-5 rounded-full transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-primary-400/50 flex items-center justify-center",
                          c.dot
                        )}
                      >
                        {col.color === c.value && <Check size={10} weight="bold" className="text-white" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-200 flex-1 truncate">
                {col.label}
              </h3>
              <span className="text-xs text-primary-400 dark:text-primary-500 tabular-nums">
                {col.cards.length}
              </span>
              <button
                onClick={() => setActiveQuickAdd(activeQuickAdd === col.id ? null : col.id)}
                aria-label={`Add bookmark to ${col.label}`}
                className="p-1 rounded-md hover:bg-primary-100 dark:hover:bg-primary-800 text-primary-400 dark:text-primary-500 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
              >
                <Plus size={14} />
              </button>
            </div>

            {/* Quick-add input */}
            {activeQuickAdd === col.id && (
              <div
                className="flex items-center gap-2 px-3 py-2.5 border-b border-primary-100 dark:border-primary-800/40 bg-primary-50/60 dark:bg-primary-800/20"
                style={{ animation: `fadeInScale 0.25s ${SPRING} both` }}
              >
                <LinkIcon size={14} className="text-primary-400 dark:text-primary-500 shrink-0" />
                <input
                  type="url"
                  placeholder="Paste URL..."
                  aria-label={`Add URL to ${col.label}`}
                  className="flex-1 bg-transparent text-xs text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none"
                  autoFocus
                  onKeyDown={(e) => { if (e.key === "Escape") setActiveQuickAdd(null); }}
                />
                <button
                  onClick={() => setActiveQuickAdd(null)}
                  aria-label="Cancel"
                  className="p-0.5 rounded hover:bg-primary-200/60 dark:hover:bg-primary-700/60 text-primary-400 dark:text-primary-500 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            )}

            {/* Cards */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2 min-h-[120px]">
              {sortedCards(col.cards).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <BookmarkSimple size={28} className="text-primary-200 dark:text-primary-700 mb-2" />
                  <p className="text-xs text-primary-400 dark:text-primary-500">No bookmarks yet</p>
                </div>
              ) : (
                sortedCards(col.cards).map((card, i) => (
                  <div
                    key={card.id}
                    draggable
                    className="group relative rounded-lg border border-primary-200/60 dark:border-primary-700/40 bg-white dark:bg-primary-900/60 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary-200/30 dark:hover:shadow-primary-900/30 active:scale-[0.98] cursor-grab active:cursor-grabbing"
                    style={{ animation: `fadeInUp 0.35s ${SPRING} ${i * 50}ms both` }}
                  >
                    {/* Thumbnail */}
                    {card.thumbnail && (
                      <div className={cn(
                        "h-20 bg-gradient-to-br",
                        col.color === "primary" && "from-primary-100 to-primary-200 dark:from-primary-800 dark:to-primary-900",
                        col.color === "secondary" && "from-secondary-100 to-secondary-200 dark:from-secondary-800 dark:to-secondary-900",
                        col.color === "tertiary" && "from-tertiary-100 to-tertiary-200 dark:from-tertiary-800 dark:to-tertiary-900",
                        col.color === "rose" && "from-rose-100 to-rose-200 dark:from-rose-800 dark:to-rose-900",
                        col.color === "emerald" && "from-emerald-100 to-emerald-200 dark:from-emerald-800 dark:to-emerald-900",
                      )} />
                    )}

                    <div className="p-2.5">
                      {/* Pin indicator */}
                      {card.pinned && (
                        <PushPin size={10} weight="fill" className="text-tertiary-500 dark:text-tertiary-400 mb-1" />
                      )}

                      <h4 className="text-xs font-semibold text-primary-800 dark:text-primary-200 line-clamp-2 leading-snug mb-1">
                        {card.title}
                      </h4>

                      <div className="flex items-center gap-1 mb-2">
                        <Globe size={10} className="text-primary-400 dark:text-primary-500 shrink-0" />
                        <span className="text-[10px] text-primary-400 dark:text-primary-500 truncate">
                          {card.domain}
                        </span>
                      </div>

                      {/* Tags */}
                      {card.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {card.tags.map((tag) => (
                            <span
                              key={tag}
                              className={cn(
                                "text-[9px] px-1.5 py-0.5 rounded-full font-medium",
                                COLOR_BADGES[col.color] || COLOR_BADGES.primary
                              )}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Card actions */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => togglePin(col.id, card.id)}
                          aria-label={card.pinned ? "Unpin" : "Pin to top"}
                          className={cn(
                            "p-1 rounded transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50",
                            card.pinned
                              ? "text-tertiary-500 dark:text-tertiary-400 hover:bg-tertiary-50 dark:hover:bg-tertiary-900/20"
                              : "text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800"
                          )}
                        >
                          <PushPin size={12} weight={card.pinned ? "fill" : "regular"} />
                        </button>
                        <button
                          aria-label="Move card"
                          className="p-1 rounded text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
                        >
                          <ArrowsOutCardinal size={12} />
                        </button>
                        <button
                          aria-label="More actions"
                          className="p-1 rounded text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
                        >
                          <DotsThree size={12} weight="bold" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}

        {/* New column */}
        {showNewColumn ? (
          <div
            className="w-72 shrink-0 rounded-xl border border-dashed border-primary-300 dark:border-primary-600 bg-white/50 dark:bg-primary-900/30 p-4 flex flex-col gap-3"
            style={{ animation: `fadeInScale 0.3s ${SPRING} both` }}
          >
            <input
              type="text"
              value={newColumnName}
              onChange={(e) => setNewColumnName(e.target.value)}
              placeholder="Collection name..."
              aria-label="New collection name"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") addColumn();
                if (e.key === "Escape") { setShowNewColumn(false); setNewColumnName(""); }
              }}
              className="w-full px-3 py-2 rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900/60 text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/50"
            />
            <div className="flex gap-2">
              <button
                onClick={addColumn}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-600 dark:bg-primary-500 text-white hover:bg-primary-700 dark:hover:bg-primary-400 transition-colors active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary-400/50"
              >
                Create
              </button>
              <button
                onClick={() => { setShowNewColumn(false); setNewColumnName(""); }}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-primary-200 dark:border-primary-700 text-primary-600 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-800/40 transition-colors active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary-400/50"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowNewColumn(true)}
            aria-label="Add collection"
            className="w-72 shrink-0 rounded-xl border border-dashed border-primary-300/60 dark:border-primary-600/40 bg-transparent flex items-center justify-center gap-2 py-8 text-sm text-primary-400 dark:text-primary-500 hover:border-primary-400 dark:hover:border-primary-500 hover:text-primary-500 dark:hover:text-primary-400 transition-colors focus-visible:ring-2 focus-visible:ring-primary-400/50"
          >
            <Plus size={16} />
            Add Collection
          </button>
        )}
      </div>
    </div>
  );
}
