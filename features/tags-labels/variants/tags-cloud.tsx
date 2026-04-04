"use client";

import * as React from "react";
import {
  Tag,
  Cloud,
  List,
  GridFour,
  Funnel,
  Broom,
  CaretRight,
  MagnifyingGlass,
  Warning,
  Copy,
  Trash,
  TrendUp,
  TrendDown,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface TagData {
  id: string;
  name: string;
  color: string;
  category: string;
  usageCount: number;
}

interface TaggedItem {
  id: string;
  title: string;
}

type ViewMode = "cloud" | "list" | "grid";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes popIn{0%{opacity:0;transform:scale(0.6)}100%{opacity:1;transform:scale(1)}}
@keyframes slideRight{0%{opacity:0;transform:translateX(12px)}100%{opacity:1;transform:translateX(0)}}
`;

const CATEGORIES = ["Engineering", "Design", "Marketing", "Operations"];

const CATEGORY_COLORS: Record<string, string> = {
  Engineering: "#3b82f6",
  Design: "#8b5cf6",
  Marketing: "#ec4899",
  Operations: "#f97316",
};

const SEED_TAGS: TagData[] = [
  { id: "t1", name: "bug", color: "#ef4444", category: "Engineering", usageCount: 47 },
  { id: "t2", name: "feature", color: "#3b82f6", category: "Engineering", usageCount: 89 },
  { id: "t3", name: "urgent", color: "#f97316", category: "Operations", usageCount: 12 },
  { id: "t4", name: "design-review", color: "#8b5cf6", category: "Design", usageCount: 34 },
  { id: "t5", name: "docs", color: "#22c55e", category: "Engineering", usageCount: 23 },
  { id: "t6", name: "performance", color: "#06b6d4", category: "Engineering", usageCount: 18 },
  { id: "t7", name: "branding", color: "#ec4899", category: "Marketing", usageCount: 9 },
  { id: "t8", name: "accessibility", color: "#eab308", category: "Design", usageCount: 15 },
  { id: "t9", name: "infra", color: "#64748b", category: "Operations", usageCount: 31 },
  { id: "t10", name: "copy", color: "#78716c", category: "Marketing", usageCount: 6 },
  { id: "t11", name: "security", color: "#dc2626", category: "Engineering", usageCount: 42 },
  { id: "t12", name: "testing", color: "#0ea5e9", category: "Engineering", usageCount: 27 },
  { id: "t13", name: "migration", color: "#64748b", category: "Operations", usageCount: 3 },
  { id: "t14", name: "ux-research", color: "#a855f7", category: "Design", usageCount: 11 },
  { id: "t15", name: "seo", color: "#22c55e", category: "Marketing", usageCount: 0 },
  { id: "t16", name: "deprecated", color: "#78716c", category: "Engineering", usageCount: 0 },
];

const ITEMS_BY_TAG: Record<string, TaggedItem[]> = {
  t1: [
    { id: "i1", title: "Fix auth token refresh loop" },
    { id: "i2", title: "Safari layout shift on dashboard" },
    { id: "i3", title: "API timeout on large exports" },
  ],
  t2: [
    { id: "i4", title: "Multi-tenant workspace switching" },
    { id: "i5", title: "Real-time collaboration" },
    { id: "i6", title: "Custom webhook integrations" },
    { id: "i7", title: "Advanced search with filters" },
  ],
  t4: [
    { id: "i8", title: "New onboarding flow mockups" },
    { id: "i9", title: "Settings page redesign" },
  ],
  t11: [
    { id: "i10", title: "Implement CSP headers" },
    { id: "i11", title: "Rate limiting on auth endpoints" },
  ],
};

const DUPLICATE_SUGGESTIONS = [
  { a: "docs", b: "documentation" },
  { a: "infra", b: "infrastructure" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getTagSize(usage: number, maxUsage: number): number {
  if (maxUsage === 0) return 14;
  const ratio = usage / maxUsage;
  return Math.round(12 + ratio * 20);
}

function getTagWeight(usage: number, maxUsage: number): number {
  if (maxUsage === 0) return 400;
  const ratio = usage / maxUsage;
  return ratio > 0.6 ? 700 : ratio > 0.3 ? 600 : 400;
}

/* ------------------------------------------------------------------ */
/*  Stats Bar                                                          */
/* ------------------------------------------------------------------ */

function StatsBar({ tags }: { tags: TagData[] }) {
  const total = tags.length;
  const totalUsage = tags.reduce((s, t) => s + t.usageCount, 0);
  const mostUsed = tags.reduce((best, t) => (t.usageCount > best.usageCount ? t : best), tags[0]);
  const leastUsed = tags.filter((t) => t.usageCount > 0).reduce(
    (worst, t) => (t.usageCount < worst.usageCount ? t : worst),
    tags.filter((t) => t.usageCount > 0)[0] ?? tags[0]
  );
  const unused = tags.filter((t) => t.usageCount === 0).length;

  const stats = [
    { label: "Total Tags", value: total, icon: Tag },
    { label: "Total Uses", value: totalUsage, icon: TrendUp },
    { label: "Most Used", value: mostUsed?.name ?? "-", icon: TrendUp },
    { label: "Least Used", value: leastUsed?.name ?? "-", icon: TrendDown },
    { label: "Untagged", value: `${unused} unused`, icon: Warning },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className="rounded-lg border border-secondary-200/60 dark:border-secondary-700/40 bg-white/60 dark:bg-secondary-900/30 backdrop-blur-sm p-3"
          style={{
            animation: `fadeInUp 0.4s ${SPRING} ${i * 60}ms both`,
            boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
          }}
        >
          <div className="flex items-center gap-1.5 mb-1">
            <stat.icon size={12} className="text-secondary-400 dark:text-secondary-500" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-secondary-400 dark:text-secondary-500">
              {stat.label}
            </span>
          </div>
          <span className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 truncate block">
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Cloud View                                                         */
/* ------------------------------------------------------------------ */

function CloudView({
  tags,
  maxUsage,
  selectedId,
  onSelect,
}: {
  tags: TagData[];
  maxUsage: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 py-6 px-4">
      {tags.map((tag, i) => {
        const size = getTagSize(tag.usageCount, maxUsage);
        const weight = getTagWeight(tag.usageCount, maxUsage);
        const isSelected = selectedId === tag.id;
        return (
          <button
            key={tag.id}
            onClick={() => onSelect(tag.id)}
            className={cn(
              "rounded-lg px-2 py-0.5 transition-all duration-200 active:scale-[0.98] hover:opacity-80",
              isSelected && "ring-2 ring-offset-2 ring-offset-secondary-50 dark:ring-offset-secondary-950 ring-primary-400"
            )}
            style={{
              fontSize: size,
              fontWeight: weight,
              color: tag.color,
              animation: `popIn 0.5s ${SPRING} ${i * 40}ms both`,
              textShadow: `0 1px 8px ${tag.color}22`,
            }}
          >
            {tag.name}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  List View                                                          */
/* ------------------------------------------------------------------ */

function ListView({
  tags,
  maxUsage,
  selectedId,
  onSelect,
}: {
  tags: TagData[];
  maxUsage: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="divide-y divide-secondary-100 dark:divide-secondary-800">
      {tags.map((tag, i) => {
        const isSelected = selectedId === tag.id;
        const barWidth = maxUsage > 0 ? (tag.usageCount / maxUsage) * 100 : 0;
        return (
          <button
            key={tag.id}
            onClick={() => onSelect(tag.id)}
            className={cn(
              "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-all duration-200 hover:bg-secondary-50 dark:hover:bg-secondary-800/50 active:scale-[0.98]",
              isSelected && "bg-primary-50 dark:bg-primary-900/15"
            )}
            style={{ animation: `fadeInUp 0.35s ${SPRING} ${i * 30}ms both` }}
          >
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: tag.color, boxShadow: `0 0 6px ${tag.color}44` }}
            />
            <span className="text-sm font-medium text-secondary-800 dark:text-secondary-200 min-w-[100px]">
              {tag.name}
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-secondary-100 dark:bg-secondary-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${barWidth}%`,
                  backgroundColor: tag.color,
                  transition: `width 0.5s ${SPRING}`,
                }}
              />
            </div>
            <span className="text-xs tabular-nums text-secondary-400 dark:text-secondary-500 w-10 text-right">
              {tag.usageCount}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Grid View                                                          */
/* ------------------------------------------------------------------ */

function GridView({
  tags,
  selectedId,
  onSelect,
}: {
  tags: TagData[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2">
      {tags.map((tag, i) => {
        const isSelected = selectedId === tag.id;
        return (
          <button
            key={tag.id}
            onClick={() => onSelect(tag.id)}
            className={cn(
              "flex flex-col items-start gap-1.5 rounded-lg border border-secondary-200/60 dark:border-secondary-700/40 p-3 transition-all duration-200 hover:bg-secondary-50 dark:hover:bg-secondary-800/50 active:scale-[0.98] text-left",
              isSelected && "ring-2 ring-primary-400 bg-primary-50 dark:bg-primary-900/15"
            )}
            style={{ animation: `scaleIn 0.4s ${SPRING} ${i * 40}ms both` }}
          >
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: tag.color, boxShadow: `0 0 8px ${tag.color}44` }}
              />
              <span className="text-sm font-medium text-secondary-800 dark:text-secondary-200">
                {tag.name}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="text-[10px] text-secondary-400 dark:text-secondary-500">
                {tag.category}
              </span>
              <span className="ml-auto text-xs tabular-nums font-medium text-secondary-500 dark:text-secondary-400">
                {tag.usageCount}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Detail Panel                                                       */
/* ------------------------------------------------------------------ */

function DetailPanel({ tag, items }: { tag: TagData; items: TaggedItem[] }) {
  return (
    <div
      className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/40 backdrop-blur-md p-4"
      style={{
        animation: `slideRight 0.4s ${SPRING} both`,
        boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.015)",
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <span
          className="inline-block h-3 w-3 rounded-full"
          style={{ backgroundColor: tag.color, boxShadow: `0 0 8px ${tag.color}44` }}
        />
        <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">
          {tag.name}
        </h3>
        <span className="ml-auto text-xs text-secondary-400 dark:text-secondary-500">
          {tag.usageCount} uses
        </span>
      </div>

      <div className="text-[10px] uppercase tracking-wider text-secondary-400 dark:text-secondary-500 mb-2">
        Items with this tag
      </div>

      {items.length > 0 ? (
        <div className="space-y-1.5">
          {items.map((item, i) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800/40 transition-colors duration-150"
              style={{ animation: `fadeInUp 0.3s ${SPRING} ${i * 50}ms both` }}
            >
              <CaretRight size={10} className="text-secondary-400 shrink-0" />
              {item.title}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-secondary-400 dark:text-secondary-500 italic py-2">
          No items tagged yet
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Cleanup Section                                                    */
/* ------------------------------------------------------------------ */

function CleanupSection({ tags }: { tags: TagData[] }) {
  const unused = tags.filter((t) => t.usageCount === 0);

  return (
    <div
      className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/40 backdrop-blur-md p-4"
      style={{
        animation: `fadeInUp 0.5s ${SPRING} 200ms both`,
        boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.015)",
      }}
    >
      <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 flex items-center gap-2 mb-3">
        <Broom size={16} className="text-secondary-400" />
        Cleanup Suggestions
      </h3>

      {/* Unused tags */}
      {unused.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Warning size={12} className="text-amber-500" />
            <span className="text-xs font-medium text-secondary-600 dark:text-secondary-400">
              Unused tags ({unused.length})
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {unused.map((tag, i) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 dark:border-amber-800/40 bg-amber-50 dark:bg-amber-900/15 px-2.5 py-1 text-xs text-amber-700 dark:text-amber-400"
                style={{ animation: `chipIn 0.3s ${SPRING} ${i * 50}ms both` }}
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                {tag.name}
                <button
                  className="rounded-full p-0.5 hover:bg-amber-200 dark:hover:bg-amber-800/40 transition-colors active:scale-[0.98]"
                  aria-label={`Remove unused tag ${tag.name}`}
                >
                  <Trash size={10} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Duplicate suggestions */}
      {DUPLICATE_SUGGESTIONS.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Copy size={12} className="text-secondary-400 dark:text-secondary-500" />
            <span className="text-xs font-medium text-secondary-600 dark:text-secondary-400">
              Possible duplicates
            </span>
          </div>
          <div className="space-y-1.5">
            {DUPLICATE_SUGGESTIONS.map((dup, i) => (
              <div
                key={`${dup.a}-${dup.b}`}
                className="flex items-center gap-2 rounded-md bg-secondary-50 dark:bg-secondary-800/30 px-3 py-2 text-xs text-secondary-600 dark:text-secondary-400"
                style={{ animation: `fadeInUp 0.3s ${SPRING} ${i * 60}ms both` }}
              >
                <span className="font-medium">{dup.a}</span>
                <span className="text-secondary-400">and</span>
                <span className="font-medium">{dup.b}</span>
                <button className="ml-auto text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors active:scale-[0.98]">
                  Merge
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function TagsCloud() {
  const [viewMode, setViewMode] = React.useState<ViewMode>("cloud");
  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);
  const [selectedTag, setSelectedTag] = React.useState<string | null>(null);

  const filteredTags = React.useMemo(
    () => (activeCategory ? SEED_TAGS.filter((t) => t.category === activeCategory) : SEED_TAGS),
    [activeCategory]
  );

  const maxUsage = React.useMemo(
    () => Math.max(...filteredTags.map((t) => t.usageCount), 1),
    [filteredTags]
  );

  const selectedTagData = SEED_TAGS.find((t) => t.id === selectedTag);
  const selectedItems = selectedTag ? (ITEMS_BY_TAG[selectedTag] ?? []) : [];

  const viewModes: Array<{ mode: ViewMode; icon: typeof Cloud; label: string }> = [
    { mode: "cloud", icon: Cloud, label: "Cloud" },
    { mode: "list", icon: List, label: "List" },
    { mode: "grid", icon: GridFour, label: "Grid" },
  ];

  return (
    <div
      data-testid="tags-page"
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-4 sm:p-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div
          className="mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 tracking-tight flex items-center gap-2">
            <Tag size={22} weight="duotone" className="text-primary-500" />
            Tag Explorer
          </h1>
          <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
            Explore and manage your tag taxonomy
          </p>
        </div>

        {/* Stats */}
        <div
          className="mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
        >
          <StatsBar tags={SEED_TAGS} />
        </div>

        {/* Controls: category tabs + view toggle */}
        <div
          className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 160ms both` }}
        >
          {/* Category tabs */}
          <div className="flex items-center gap-1 overflow-x-auto">
            <Funnel size={14} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
            <button
              onClick={() => setActiveCategory(null)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.98]",
                !activeCategory
                  ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                  : "text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800"
              )}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.98]",
                  activeCategory === cat
                    ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                    : "text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800"
                )}
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full mr-1"
                  style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                />
                {cat}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="flex items-center rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white/70 dark:bg-secondary-900/50 p-0.5">
            {viewModes.map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 active:scale-[0.98]",
                  viewMode === mode
                    ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                    : "text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300"
                )}
                aria-label={`${label} view`}
              >
                <Icon size={13} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main content: view + detail panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <div
              className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/40 backdrop-blur-md overflow-hidden"
              style={{
                animation: `fadeInUp 0.5s ${SPRING} 240ms both`,
                boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.015)",
              }}
            >
              {viewMode === "cloud" && (
                <CloudView
                  tags={filteredTags}
                  maxUsage={maxUsage}
                  selectedId={selectedTag}
                  onSelect={setSelectedTag}
                />
              )}
              {viewMode === "list" && (
                <ListView
                  tags={filteredTags}
                  maxUsage={maxUsage}
                  selectedId={selectedTag}
                  onSelect={setSelectedTag}
                />
              )}
              {viewMode === "grid" && (
                <GridView
                  tags={filteredTags}
                  selectedId={selectedTag}
                  onSelect={setSelectedTag}
                />
              )}
            </div>
          </div>

          {/* Side panel */}
          <div className="space-y-4">
            {selectedTagData ? (
              <DetailPanel tag={selectedTagData} items={selectedItems} />
            ) : (
              <div
                className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/40 backdrop-blur-md p-6 text-center"
                style={{
                  animation: `fadeInUp 0.5s ${SPRING} 320ms both`,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                }}
              >
                <MagnifyingGlass size={28} weight="thin" className="mx-auto text-secondary-300 dark:text-secondary-600 mb-2" />
                <p className="text-xs text-secondary-400 dark:text-secondary-500">
                  Select a tag to see details
                </p>
              </div>
            )}

            <CleanupSection tags={SEED_TAGS} />
          </div>
        </div>
      </div>
    </div>
  );
}
