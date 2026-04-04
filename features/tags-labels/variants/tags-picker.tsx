"use client";

import * as React from "react";
import {
  Tag,
  X,
  MagnifyingGlass,
  Plus,
  Check,
  Clock,
  Sparkle,
  CaretDown,
  Warning,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface TagOption {
  id: string;
  name: string;
  color: string;
}

interface ContentItem {
  id: string;
  title: string;
  description: string;
  assignedTags: string[];
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes chipIn{0%{opacity:0;transform:scale(0.7)}100%{opacity:1;transform:scale(1)}}
@keyframes chipOut{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(0.7)}}
@keyframes slideDown{0%{opacity:0;transform:translateY(-4px)}100%{opacity:1;transform:translateY(0)}}
`;

const MAX_TAGS = 8;

const ALL_TAGS: TagOption[] = [
  { id: "t1", name: "bug", color: "#ef4444" },
  { id: "t2", name: "feature", color: "#3b82f6" },
  { id: "t3", name: "urgent", color: "#f97316" },
  { id: "t4", name: "design-review", color: "#8b5cf6" },
  { id: "t5", name: "docs", color: "#22c55e" },
  { id: "t6", name: "performance", color: "#06b6d4" },
  { id: "t7", name: "branding", color: "#ec4899" },
  { id: "t8", name: "accessibility", color: "#eab308" },
  { id: "t9", name: "infra", color: "#64748b" },
  { id: "t10", name: "copy", color: "#78716c" },
  { id: "t11", name: "security", color: "#dc2626" },
  { id: "t12", name: "testing", color: "#0ea5e9" },
];

const RECENTLY_USED_IDS = ["t1", "t2", "t4", "t6"];

const SUGGESTED_TAG_IDS = ["t5", "t8", "t12"];

const SEED_ITEMS: ContentItem[] = [
  { id: "i1", title: "User authentication flow", description: "Login and signup pages with OAuth support", assignedTags: ["t2", "t11"] },
  { id: "i2", title: "Dashboard performance", description: "Optimize initial load time to under 2s", assignedTags: ["t6", "t1"] },
  { id: "i3", title: "Navigation redesign", description: "New sidebar layout with collapsible groups", assignedTags: ["t4"] },
];

/* ------------------------------------------------------------------ */
/*  Color Dot                                                          */
/* ------------------------------------------------------------------ */

function ColorDot({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        boxShadow: `0 0 6px ${color}44`,
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Tag Chip                                                           */
/* ------------------------------------------------------------------ */

function TagChip({
  tag,
  onRemove,
  index,
}: {
  tag: TagOption;
  onRemove: (id: string) => void;
  index: number;
}) {
  const [removing, setRemoving] = React.useState(false);

  const handleRemove = () => {
    setRemoving(true);
    setTimeout(() => onRemove(tag.id), 180);
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-secondary-200 dark:border-secondary-700 bg-white/80 dark:bg-secondary-800/60 backdrop-blur-sm px-2.5 py-1 text-xs font-medium text-secondary-700 dark:text-secondary-300 transition-all duration-200",
        removing && "pointer-events-none"
      )}
      style={{
        animation: removing
          ? `chipOut 0.18s ${SPRING} both`
          : `chipIn 0.3s ${SPRING} ${index * 50}ms both`,
      }}
    >
      <ColorDot color={tag.color} />
      {tag.name}
      <button
        onClick={handleRemove}
        className="rounded-full p-0.5 text-secondary-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-150 active:scale-[0.98]"
        aria-label={`Remove ${tag.name}`}
      >
        <X size={10} weight="bold" />
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Picker Dropdown                                                    */
/* ------------------------------------------------------------------ */

function PickerDropdown({
  allTags,
  assignedIds,
  search,
  onSearchChange,
  onToggle,
  onCreate,
  highlightIndex,
}: {
  allTags: TagOption[];
  assignedIds: string[];
  search: string;
  onSearchChange: (v: string) => void;
  onToggle: (id: string) => void;
  onCreate: (name: string) => void;
  highlightIndex: number;
}) {
  const filtered = allTags.filter(
    (t) => t.name.toLowerCase().includes(search.toLowerCase())
  );
  const recentlyUsed = allTags.filter((t) => RECENTLY_USED_IDS.includes(t.id));
  const suggested = allTags.filter((t) => SUGGESTED_TAG_IDS.includes(t.id));
  const exactMatch = allTags.some((t) => t.name.toLowerCase() === search.toLowerCase());
  const showCreateOption = search.trim() && !exactMatch;

  /* Build flat list for keyboard nav */
  const flatItems: Array<{ type: "tag" | "create"; id: string }> = [];
  if (!search) {
    for (const t of recentlyUsed) flatItems.push({ type: "tag", id: t.id });
    for (const t of suggested) {
      if (!flatItems.some((f) => f.id === t.id)) flatItems.push({ type: "tag", id: t.id });
    }
    for (const t of allTags) {
      if (!flatItems.some((f) => f.id === t.id)) flatItems.push({ type: "tag", id: t.id });
    }
  } else {
    for (const t of filtered) flatItems.push({ type: "tag", id: t.id });
    if (showCreateOption) flatItems.push({ type: "create", id: "create" });
  }

  const renderTagRow = (tag: TagOption, idx: number, flatIdx: number) => {
    const isAssigned = assignedIds.includes(tag.id);
    const isHighlighted = highlightIndex === flatIdx;
    return (
      <button
        key={tag.id}
        onClick={() => onToggle(tag.id)}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-all duration-150 active:scale-[0.98]",
          isHighlighted
            ? "bg-primary-50 dark:bg-primary-900/20"
            : "hover:bg-secondary-50 dark:hover:bg-secondary-800/50"
        )}
        style={{ animation: `fadeInUp 0.3s ${SPRING} ${idx * 30}ms both` }}
      >
        <div
          className={cn(
            "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all duration-150",
            isAssigned
              ? "border-primary-500 bg-primary-500 text-white"
              : "border-secondary-300 dark:border-secondary-600"
          )}
        >
          {isAssigned && <Check size={10} weight="bold" />}
        </div>
        <ColorDot color={tag.color} size={10} />
        <span className="text-secondary-700 dark:text-secondary-300">{tag.name}</span>
      </button>
    );
  };

  return (
    <div
      className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white/95 dark:bg-secondary-900/95 backdrop-blur-md"
      style={{
        animation: `slideDown 0.25s ${SPRING} both`,
        boxShadow: "0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)",
      }}
    >
      {/* Search */}
      <div className="sticky top-0 z-10 border-b border-secondary-100 dark:border-secondary-800 bg-white/95 dark:bg-secondary-900/95 backdrop-blur-md p-2">
        <div className="relative">
          <MagnifyingGlass
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-secondary-400"
          />
          <input
            autoFocus
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search or create tag..."
            className="w-full rounded-md border border-secondary-200 dark:border-secondary-700 bg-secondary-50/50 dark:bg-secondary-800/40 pl-7 pr-3 py-1.5 text-xs text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 transition-all duration-200"
          />
        </div>
      </div>

      <div className="p-1.5">
        {!search && (
          <>
            {/* Recently used */}
            <div className="px-2 pt-1 pb-0.5">
              <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-400 dark:text-secondary-500">
                <Clock size={10} />
                Recently used
              </span>
            </div>
            {recentlyUsed.map((t, i) => {
              const flatIdx = flatItems.findIndex((f) => f.id === t.id);
              return renderTagRow(t, i, flatIdx);
            })}

            {/* Suggested */}
            <div className="px-2 pt-2 pb-0.5">
              <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-400 dark:text-secondary-500">
                <Sparkle size={10} />
                Suggested
              </span>
            </div>
            {suggested.map((t, i) => {
              const flatIdx = flatItems.findIndex((f) => f.id === t.id);
              return renderTagRow(t, i, flatIdx);
            })}

            {/* All tags */}
            <div className="px-2 pt-2 pb-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-secondary-400 dark:text-secondary-500">
                All tags
              </span>
            </div>
            {allTags
              .filter((t) => !RECENTLY_USED_IDS.includes(t.id) && !SUGGESTED_TAG_IDS.includes(t.id))
              .map((t, i) => {
                const flatIdx = flatItems.findIndex((f) => f.id === t.id);
                return renderTagRow(t, i, flatIdx);
              })}
          </>
        )}

        {search && (
          <>
            {filtered.map((t, i) => {
              const flatIdx = flatItems.findIndex((f) => f.id === t.id);
              return renderTagRow(t, i, flatIdx);
            })}
            {showCreateOption && (
              <button
                onClick={() => onCreate(search.trim())}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-all duration-150 active:scale-[0.98]",
                  highlightIndex === flatItems.length - 1
                    ? "bg-primary-50 dark:bg-primary-900/20"
                    : "hover:bg-secondary-50 dark:hover:bg-secondary-800/50"
                )}
              >
                <Plus size={14} weight="bold" className="text-primary-500" />
                <span className="text-secondary-500 dark:text-secondary-400">Create:</span>
                <span className="font-medium text-primary-600 dark:text-primary-400">{search.trim()}</span>
              </button>
            )}
            {filtered.length === 0 && !showCreateOption && (
              <p className="px-2 py-3 text-center text-xs text-secondary-400">No tags found</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Item Card                                                          */
/* ------------------------------------------------------------------ */

function ItemCard({
  item,
  allTags,
  onUpdateTags,
  index,
}: {
  item: ContentItem;
  allTags: TagOption[];
  onUpdateTags: (itemId: string, tagIds: string[]) => void;
  index: number;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [highlightIndex, setHighlightIndex] = React.useState(-1);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const assignedTags = allTags.filter((t) => item.assignedTags.includes(t.id));
  const atLimit = item.assignedTags.length >= MAX_TAGS;

  /* Close on outside click */
  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
        setHighlightIndex(-1);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  /* Keyboard navigation */
  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (!open) {
        if (e.key === "Enter" || e.key === " ") { setOpen(true); e.preventDefault(); }
        return;
      }
      const filtered = allTags.filter((t) =>
        t.name.toLowerCase().includes(search.toLowerCase())
      );
      const totalItems = filtered.length + (search.trim() && !allTags.some((t) => t.name.toLowerCase() === search.toLowerCase()) ? 1 : 0);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightIndex((prev) => (prev + 1) % totalItems);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightIndex((prev) => (prev <= 0 ? totalItems - 1 : prev - 1));
      } else if (e.key === "Enter" && highlightIndex >= 0) {
        e.preventDefault();
        if (highlightIndex < filtered.length) {
          handleToggle(filtered[highlightIndex].id);
        } else {
          handleCreate(search.trim());
        }
      } else if (e.key === "Escape") {
        setOpen(false);
        setSearch("");
        setHighlightIndex(-1);
      }
    },
    [open, search, highlightIndex, allTags]
  );

  const handleToggle = (tagId: string) => {
    const current = item.assignedTags;
    if (current.includes(tagId)) {
      onUpdateTags(item.id, current.filter((id) => id !== tagId));
    } else if (!atLimit) {
      onUpdateTags(item.id, [...current, tagId]);
    }
  };

  const handleRemove = (tagId: string) => {
    onUpdateTags(item.id, item.assignedTags.filter((id) => id !== tagId));
  };

  const handleCreate = (name: string) => {
    /* Visual only — would create tag + assign in real app */
    setSearch("");
  };

  return (
    <div
      ref={containerRef}
      className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/40 backdrop-blur-md p-4"
      style={{
        animation: `fadeInUp 0.5s ${SPRING} ${index * 80}ms both`,
        boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.015)",
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">
          {item.title}
        </h3>
        <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
          {item.description}
        </p>
      </div>

      {/* Assigned chips */}
      <div className="flex flex-wrap items-center gap-1.5 mb-2">
        {assignedTags.map((tag, i) => (
          <TagChip key={tag.id} tag={tag} onRemove={handleRemove} index={i} />
        ))}

        {/* Add tag trigger */}
        <div className="relative">
          <button
            onClick={() => { setOpen(!open); setSearch(""); setHighlightIndex(-1); }}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border border-dashed border-secondary-300 dark:border-secondary-600 px-2.5 py-1 text-xs text-secondary-400 dark:text-secondary-500 hover:border-primary-400 hover:text-primary-500 dark:hover:border-primary-500 dark:hover:text-primary-400 transition-all duration-200 active:scale-[0.98]",
              atLimit && "opacity-50 cursor-not-allowed"
            )}
            disabled={atLimit}
            aria-label="Add tag"
          >
            <Plus size={10} weight="bold" />
            Add
          </button>

          {open && (
            <PickerDropdown
              allTags={allTags}
              assignedIds={item.assignedTags}
              search={search}
              onSearchChange={(v) => { setSearch(v); setHighlightIndex(-1); }}
              onToggle={handleToggle}
              onCreate={handleCreate}
              highlightIndex={highlightIndex}
            />
          )}
        </div>
      </div>

      {/* Limit indicator */}
      <div className="flex items-center gap-1.5">
        <div className="h-1 flex-1 rounded-full bg-secondary-100 dark:bg-secondary-800 overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              atLimit
                ? "bg-red-400 dark:bg-red-500"
                : item.assignedTags.length > MAX_TAGS * 0.7
                  ? "bg-amber-400 dark:bg-amber-500"
                  : "bg-primary-400 dark:bg-primary-500"
            )}
            style={{ width: `${(item.assignedTags.length / MAX_TAGS) * 100}%`, transition: `width 0.4s ${SPRING}` }}
          />
        </div>
        <span className={cn(
          "text-[10px] tabular-nums",
          atLimit ? "text-red-500" : "text-secondary-400 dark:text-secondary-500"
        )}>
          {item.assignedTags.length}/{MAX_TAGS}
        </span>
        {atLimit && <Warning size={10} className="text-red-500" />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function TagsPicker() {
  const [tags, setTags] = React.useState<TagOption[]>(ALL_TAGS);
  const [items, setItems] = React.useState<ContentItem[]>(SEED_ITEMS);

  const handleUpdateTags = React.useCallback((itemId: string, tagIds: string[]) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, assignedTags: tagIds } : item))
    );
  }, []);

  return (
    <div
      data-testid="tags-page"
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-4 sm:p-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div
          className="mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 tracking-tight flex items-center gap-2">
            <Tag size={22} weight="duotone" className="text-primary-500" />
            Tag Assignment
          </h1>
          <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
            Assign tags to your items. Max {MAX_TAGS} per item.
          </p>
        </div>

        {/* Items */}
        <div className="space-y-4">
          {items.map((item, i) => (
            <ItemCard
              key={item.id}
              item={item}
              allTags={tags}
              onUpdateTags={handleUpdateTags}
              index={i}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
