"use client";

import * as React from "react";
import {
  Tag,
  MagnifyingGlass,
  Plus,
  Trash,
  PencilSimple,
  SortAscending,
  CaretDown,
  CaretRight,
  ArrowsMerge,
  Check,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface TagItem {
  id: string;
  name: string;
  color: string;
  description: string;
  usageCount: number;
  createdAt: string;
  category: string;
}

type SortMode = "name" | "usage" | "date";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes chipRemove{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(0.7)}}
`;

const COLOR_SWATCHES = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899",
  "#64748b", "#78716c",
];

const CATEGORIES = ["Engineering", "Design", "Marketing", "Operations"];

const SEED_TAGS: TagItem[] = [
  { id: "t1", name: "bug", color: "#ef4444", description: "Something isn't working", usageCount: 47, createdAt: "2025-11-02", category: "Engineering" },
  { id: "t2", name: "feature", color: "#3b82f6", description: "New feature request", usageCount: 89, createdAt: "2025-10-15", category: "Engineering" },
  { id: "t3", name: "urgent", color: "#f97316", description: "Needs immediate attention", usageCount: 12, createdAt: "2025-12-01", category: "Operations" },
  { id: "t4", name: "design-review", color: "#8b5cf6", description: "Requires design approval", usageCount: 34, createdAt: "2025-11-20", category: "Design" },
  { id: "t5", name: "docs", color: "#22c55e", description: "Documentation updates", usageCount: 23, createdAt: "2025-10-28", category: "Engineering" },
  { id: "t6", name: "performance", color: "#06b6d4", description: "Speed and optimization", usageCount: 18, createdAt: "2026-01-05", category: "Engineering" },
  { id: "t7", name: "branding", color: "#ec4899", description: "Brand identity and assets", usageCount: 9, createdAt: "2026-01-12", category: "Marketing" },
  { id: "t8", name: "accessibility", color: "#eab308", description: "a11y improvements", usageCount: 15, createdAt: "2025-12-18", category: "Design" },
  { id: "t9", name: "infra", color: "#64748b", description: "Infrastructure and DevOps", usageCount: 31, createdAt: "2025-11-08", category: "Operations" },
  { id: "t10", name: "copy", color: "#78716c", description: "Content and copywriting", usageCount: 6, createdAt: "2026-02-01", category: "Marketing" },
];

/* ------------------------------------------------------------------ */
/*  Color Dot                                                          */
/* ------------------------------------------------------------------ */

function ColorDot({ color, size = 10 }: { color: string; size?: number }) {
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
/*  Color Picker Popover                                               */
/* ------------------------------------------------------------------ */

function ColorPicker({
  value,
  onChange,
  onClose,
}: {
  value: string;
  onChange: (c: string) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="absolute left-0 top-full z-20 mt-1 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 p-2 backdrop-blur-md"
      style={{
        animation: `scaleIn 0.2s ${SPRING} both`,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)",
      }}
    >
      <div className="grid grid-cols-5 gap-1.5">
        {COLOR_SWATCHES.map((c) => (
          <button
            key={c}
            onClick={() => { onChange(c); onClose(); }}
            className={cn(
              "h-6 w-6 rounded-full transition-transform duration-150 hover:scale-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400",
              value === c && "ring-2 ring-offset-2 ring-offset-white dark:ring-offset-secondary-800 ring-secondary-400"
            )}
            style={{ backgroundColor: c }}
            aria-label={`Select color ${c}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Tag Row                                                            */
/* ------------------------------------------------------------------ */

function TagRow({
  tag,
  editingId,
  editName,
  colorPickerId,
  mergeMode,
  mergeSelection,
  onStartEdit,
  onEditNameChange,
  onFinishEdit,
  onToggleColorPicker,
  onColorChange,
  onCloseColorPicker,
  onDelete,
  onToggleMergeSelect,
  index,
}: {
  tag: TagItem;
  editingId: string | null;
  editName: string;
  colorPickerId: string | null;
  mergeMode: boolean;
  mergeSelection: string[];
  onStartEdit: (id: string, name: string) => void;
  onEditNameChange: (v: string) => void;
  onFinishEdit: () => void;
  onToggleColorPicker: (id: string) => void;
  onColorChange: (id: string, c: string) => void;
  onCloseColorPicker: () => void;
  onDelete: (id: string) => void;
  onToggleMergeSelect: (id: string) => void;
  index: number;
}) {
  const isEditing = editingId === tag.id;
  const isSelected = mergeSelection.includes(tag.id);

  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200",
        "hover:bg-secondary-50 dark:hover:bg-secondary-800/50",
        isSelected && "bg-primary-50 dark:bg-primary-900/20 ring-1 ring-primary-300 dark:ring-primary-700"
      )}
      style={{ animation: `fadeInUp 0.4s ${SPRING} ${index * 40}ms both` }}
    >
      {mergeMode && (
        <button
          onClick={() => onToggleMergeSelect(tag.id)}
          className={cn(
            "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all duration-150",
            isSelected
              ? "border-primary-500 bg-primary-500 text-white"
              : "border-secondary-300 dark:border-secondary-600"
          )}
          aria-label={`Select ${tag.name} for merge`}
        >
          {isSelected && <Check size={10} weight="bold" />}
        </button>
      )}

      <div className="relative">
        <button
          onClick={() => onToggleColorPicker(tag.id)}
          className="transition-transform duration-150 hover:scale-125 active:scale-[0.98]"
          aria-label={`Change color for ${tag.name}`}
        >
          <ColorDot color={tag.color} size={12} />
        </button>
        {colorPickerId === tag.id && (
          <ColorPicker
            value={tag.color}
            onChange={(c) => onColorChange(tag.id, c)}
            onClose={onCloseColorPicker}
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            autoFocus
            value={editName}
            onChange={(e) => onEditNameChange(e.target.value)}
            onBlur={onFinishEdit}
            onKeyDown={(e) => { if (e.key === "Enter") onFinishEdit(); if (e.key === "Escape") onFinishEdit(); }}
            className="w-full rounded border border-primary-300 dark:border-primary-600 bg-white dark:bg-secondary-800 px-2 py-0.5 text-sm text-secondary-800 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-400/50"
          />
        ) : (
          <button
            onClick={() => onStartEdit(tag.id, tag.name)}
            className="text-sm font-medium text-secondary-800 dark:text-secondary-200 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-150 text-left"
          >
            {tag.name}
          </button>
        )}
        <p className="text-xs text-secondary-400 dark:text-secondary-500 truncate mt-0.5">
          {tag.description}
        </p>
      </div>

      <span className="text-xs tabular-nums text-secondary-400 dark:text-secondary-500 whitespace-nowrap">
        {tag.usageCount} uses
      </span>

      <span className="text-xs text-secondary-400 dark:text-secondary-500 hidden sm:inline whitespace-nowrap">
        {tag.createdAt}
      </span>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={() => onStartEdit(tag.id, tag.name)}
          className="rounded p-1 text-secondary-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-150 active:scale-[0.98]"
          aria-label={`Edit ${tag.name}`}
        >
          <PencilSimple size={14} />
        </button>
        <button
          onClick={() => onDelete(tag.id)}
          className="rounded p-1 text-secondary-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-150 active:scale-[0.98]"
          aria-label={`Delete ${tag.name}`}
        >
          <Trash size={14} />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function TagsManager() {
  const [tags, setTags] = React.useState<TagItem[]>(SEED_TAGS);
  const [search, setSearch] = React.useState("");
  const [sortMode, setSortMode] = React.useState<SortMode>("name");
  const [collapsedGroups, setCollapsedGroups] = React.useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState("");
  const [colorPickerId, setColorPickerId] = React.useState<string | null>(null);
  const [mergeMode, setMergeMode] = React.useState(false);
  const [mergeSelection, setMergeSelection] = React.useState<string[]>([]);
  const [showCreate, setShowCreate] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const [newColor, setNewColor] = React.useState(COLOR_SWATCHES[5]);
  const [newDesc, setNewDesc] = React.useState("");
  const [deleteConfirm, setDeleteConfirm] = React.useState<string | null>(null);

  /* Filtered + sorted tags */
  const processed = React.useMemo(() => {
    let list = tags.filter(
      (t) =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase())
    );
    switch (sortMode) {
      case "name":
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "usage":
        list = [...list].sort((a, b) => b.usageCount - a.usageCount);
        break;
      case "date":
        list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
    }
    return list;
  }, [tags, search, sortMode]);

  /* Group by category */
  const grouped = React.useMemo(() => {
    const map: Record<string, TagItem[]> = {};
    for (const t of processed) {
      if (!map[t.category]) map[t.category] = [];
      map[t.category].push(t);
    }
    return map;
  }, [processed]);

  /* Handlers */
  const handleCreate = React.useCallback(() => {
    if (!newName.trim()) return;
    const tag: TagItem = {
      id: `t-${Date.now()}`,
      name: newName.trim().toLowerCase().replace(/\s+/g, "-"),
      color: newColor,
      description: newDesc.trim() || "No description",
      usageCount: 0,
      createdAt: new Date().toISOString().split("T")[0],
      category: CATEGORIES[0],
    };
    setTags((prev) => [tag, ...prev]);
    setNewName("");
    setNewDesc("");
    setShowCreate(false);
  }, [newName, newColor, newDesc]);

  const handleDelete = React.useCallback(
    (id: string) => {
      const tag = tags.find((t) => t.id === id);
      if (!tag) return;
      if (deleteConfirm === id) {
        setTags((prev) => prev.filter((t) => t.id !== id));
        setDeleteConfirm(null);
      } else {
        setDeleteConfirm(id);
      }
    },
    [tags, deleteConfirm]
  );

  const handleFinishEdit = React.useCallback(() => {
    if (editingId && editName.trim()) {
      setTags((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, name: editName.trim() } : t))
      );
    }
    setEditingId(null);
  }, [editingId, editName]);

  const handleColorChange = React.useCallback((id: string, color: string) => {
    setTags((prev) => prev.map((t) => (t.id === id ? { ...t, color } : t)));
  }, []);

  const handleMerge = React.useCallback(() => {
    if (mergeSelection.length < 2) return;
    const [keepId, ...removeIds] = mergeSelection;
    const keep = tags.find((t) => t.id === keepId);
    if (!keep) return;
    const totalUsage = tags
      .filter((t) => mergeSelection.includes(t.id))
      .reduce((sum, t) => sum + t.usageCount, 0);
    setTags((prev) =>
      prev
        .filter((t) => !removeIds.includes(t.id))
        .map((t) => (t.id === keepId ? { ...t, usageCount: totalUsage } : t))
    );
    setMergeSelection([]);
    setMergeMode(false);
  }, [mergeSelection, tags]);

  const toggleGroup = React.useCallback((cat: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [cat]: !prev[cat] }));
  }, []);

  const toggleMergeSelect = React.useCallback((id: string) => {
    setMergeSelection((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 2 ? [...prev, id] : prev
    );
  }, []);

  return (
    <div
      data-testid="tags-page"
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-4 sm:p-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div
          className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <div>
            <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 tracking-tight flex items-center gap-2">
              <Tag size={22} weight="duotone" className="text-primary-500" />
              Tags
            </h1>
            <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
              {tags.length} tags across {Object.keys(grouped).length} categories
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setMergeMode(!mergeMode); setMergeSelection([]); }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
                mergeMode
                  ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                  : "text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800"
              )}
            >
              <ArrowsMerge size={14} />
              Merge
            </button>
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 text-white px-3 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
              style={{ boxShadow: "0 2px 10px color-mix(in srgb, var(--color-primary-500) 30%, transparent)" }}
            >
              <Plus size={14} weight="bold" />
              New Tag
            </button>
          </div>
        </div>

        {/* Merge bar */}
        {mergeMode && mergeSelection.length > 0 && (
          <div
            className="mb-4 rounded-xl border border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/20 p-3 flex items-center justify-between"
            style={{ animation: `scaleIn 0.3s ${SPRING} both` }}
          >
            <span className="text-sm text-primary-700 dark:text-primary-300">
              {mergeSelection.length} of 2 tags selected
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setMergeSelection([])}
                className="text-xs text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300 transition-colors"
              >
                Clear
              </button>
              <button
                onClick={handleMerge}
                disabled={mergeSelection.length < 2}
                className="inline-flex items-center gap-1 rounded-lg bg-primary-500 hover:bg-primary-600 disabled:opacity-40 text-white px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-[0.98]"
              >
                <ArrowsMerge size={12} />
                Merge
              </button>
            </div>
          </div>
        )}

        {/* Delete confirmation */}
        {deleteConfirm && (
          <div
            className="mb-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-3 flex items-center justify-between"
            style={{ animation: `scaleIn 0.3s ${SPRING} both` }}
          >
            <span className="text-sm text-red-700 dark:text-red-300">
              Used on {tags.find((t) => t.id === deleteConfirm)?.usageCount ?? 0} items. Delete?
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="text-xs text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-[0.98]"
              >
                <Trash size={12} />
                Confirm
              </button>
            </div>
          </div>
        )}

        {/* Create form */}
        {showCreate && (
          <div
            className="mb-6 rounded-xl border border-secondary-200 dark:border-secondary-700/60 bg-white/70 dark:bg-secondary-900/50 backdrop-blur-md p-4"
            style={{
              animation: `scaleIn 0.3s ${SPRING} both`,
              boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.02)",
            }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="flex gap-1.5">
                {COLOR_SWATCHES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewColor(c)}
                    className={cn(
                      "h-5 w-5 rounded-full transition-transform duration-150 hover:scale-110 active:scale-[0.98]",
                      newColor === c && "ring-2 ring-offset-1 ring-offset-white dark:ring-offset-secondary-900 ring-secondary-400"
                    )}
                    style={{ backgroundColor: c }}
                    aria-label={`Select color ${c}`}
                  />
                ))}
              </div>
            </div>
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Tag name..."
              className="w-full rounded-lg border border-secondary-200 dark:border-secondary-700 bg-secondary-50/50 dark:bg-secondary-800/40 px-3 py-2 text-sm text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400 transition-all duration-200 mb-2"
            />
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Description (optional)..."
              className="w-full rounded-lg border border-secondary-200 dark:border-secondary-700 bg-secondary-50/50 dark:bg-secondary-800/40 px-3 py-2 text-sm text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400 transition-all duration-200 mb-3"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg px-3 py-1.5 text-sm text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="inline-flex items-center gap-1 rounded-lg bg-primary-500 hover:bg-primary-600 disabled:opacity-40 text-white px-4 py-1.5 text-sm font-medium transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                style={{ boxShadow: "0 2px 10px color-mix(in srgb, var(--color-primary-500) 30%, transparent)" }}
              >
                <Check size={14} weight="bold" />
                Create
              </button>
            </div>
          </div>
        )}

        {/* Search + Sort */}
        <div
          className="mb-4 flex items-center gap-3"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
        >
          <div className="relative flex-1">
            <MagnifyingGlass
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tags..."
              className="w-full rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white/70 dark:bg-secondary-900/50 backdrop-blur-sm pl-8 pr-3 py-2 text-sm text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400 transition-all duration-200"
            />
          </div>
          <div className="flex items-center gap-1">
            <SortAscending size={14} className="text-secondary-400 dark:text-secondary-500" />
            {(["name", "usage", "date"] as SortMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setSortMode(mode)}
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-medium capitalize transition-all duration-200",
                  sortMode === mode
                    ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                    : "text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800"
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Grouped tag list */}
        <div className="space-y-3">
          {Object.entries(grouped).map(([category, catTags], ci) => (
            <div
              key={category}
              className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/40 backdrop-blur-md overflow-hidden"
              style={{
                animation: `fadeInUp 0.5s ${SPRING} ${160 + ci * 80}ms both`,
                boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.015)",
              }}
            >
              <button
                onClick={() => toggleGroup(category)}
                className="flex w-full items-center gap-2 px-4 py-3 text-left transition-colors duration-150 hover:bg-secondary-50 dark:hover:bg-secondary-800/40"
              >
                {collapsedGroups[category] ? (
                  <CaretRight size={14} className="text-secondary-400" />
                ) : (
                  <CaretDown size={14} className="text-secondary-400" />
                )}
                <span className="text-xs font-semibold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
                  {category}
                </span>
                <span className="text-xs text-secondary-400 dark:text-secondary-500">
                  ({catTags.length})
                </span>
              </button>

              {!collapsedGroups[category] && (
                <div className="px-1 pb-1">
                  {catTags.map((tag, i) => (
                    <TagRow
                      key={tag.id}
                      tag={tag}
                      editingId={editingId}
                      editName={editName}
                      colorPickerId={colorPickerId}
                      mergeMode={mergeMode}
                      mergeSelection={mergeSelection}
                      onStartEdit={(id, name) => { setEditingId(id); setEditName(name); }}
                      onEditNameChange={setEditName}
                      onFinishEdit={handleFinishEdit}
                      onToggleColorPicker={(id) => setColorPickerId(colorPickerId === id ? null : id)}
                      onColorChange={handleColorChange}
                      onCloseColorPicker={() => setColorPickerId(null)}
                      onDelete={handleDelete}
                      onToggleMergeSelect={toggleMergeSelect}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Empty state */}
        {processed.length === 0 && (
          <div
            className="mt-8 text-center"
            style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
          >
            <Tag size={40} weight="thin" className="mx-auto text-secondary-300 dark:text-secondary-600" />
            <p className="mt-2 text-sm text-secondary-400 dark:text-secondary-500">
              No tags found matching &ldquo;{search}&rdquo;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
