"use client";

import * as React from "react";
import {
  MagnifyingGlass,
  Plus,
  PencilSimple,
  TrashSimple,
  FunnelSimple,
  CaretUpDown,
  Check,
  SquaresFour,
  List,
  Star,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface CrudPageProps {
  modelName?: string;
  modelNamePlural?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes cardLift{0%{transform:translateY(0) scale(1)}100%{transform:translateY(-4px) scale(1.01)}}
@keyframes revealActions{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
@keyframes shimmer{0%{background-position:-300% 0}100%{background-position:300% 0}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ITEMS = [
  { id: 1, title: "Solaris Platform", subtitle: "Enterprise SaaS", status: "Active", tags: ["Featured", "Q1"], gradient: "from-accent-400 to-accent-600", rating: 4.8, count: 2341 },
  { id: 2, title: "Meridian Studio", subtitle: "Creative Tools", status: "Draft", tags: ["Beta"], gradient: "from-secondary-400 to-secondary-600", rating: 4.2, count: 876 },
  { id: 3, title: "Vertex Analytics", subtitle: "Data Intelligence", status: "Active", tags: ["Popular", "API"], gradient: "from-tertiary-400 to-tertiary-600", rating: 4.9, count: 5210 },
  { id: 4, title: "Prism Connect", subtitle: "Communication Hub", status: "Active", tags: ["New"], gradient: "from-accent-500 to-secondary-500", rating: 4.5, count: 1432 },
  { id: 5, title: "Atlas Workflow", subtitle: "Project Management", status: "Archived", tags: ["Legacy"], gradient: "from-secondary-500 to-tertiary-500", rating: 3.9, count: 654 },
  { id: 6, title: "Nova Interface", subtitle: "Design System", status: "Active", tags: ["Featured", "v2"], gradient: "from-tertiary-500 to-accent-500", rating: 4.7, count: 3890 },
  { id: 7, title: "Orbit Engine", subtitle: "Backend Services", status: "Draft", tags: ["Internal"], gradient: "from-accent-600 to-tertiary-400", rating: 4.1, count: 412 },
  { id: 8, title: "Helix Dashboard", subtitle: "Monitoring Suite", status: "Active", tags: ["Popular"], gradient: "from-secondary-600 to-accent-400", rating: 4.6, count: 2780 },
  { id: 9, title: "Cascade Flow", subtitle: "Automation Engine", status: "Active", tags: ["Q2", "API"], gradient: "from-tertiary-600 to-secondary-400", rating: 4.4, count: 1950 },
];

const STATUS_STYLES: Record<string, string> = {
  Active: "bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300",
  Draft: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300",
  Archived: "bg-primary-100 text-primary-500 dark:bg-primary-800 dark:text-primary-400",
};

const STATUSES = ["All", "Active", "Draft", "Archived"];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function CrudCardGrid({
  modelName = "{{MODEL_NAME}}",
  modelNamePlural = "{{MODEL_NAME_PLURAL}}",
}: CrudPageProps) {
  const [search, setSearch] = React.useState("");
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [activeFilter, setActiveFilter] = React.useState("All");
  const [sortBy, setSortBy] = React.useState<"name" | "rating" | "count">("name");

  const filtered = ITEMS.filter((item) => {
    const matchSearch = item.title.toLowerCase().includes(search.toLowerCase()) || item.subtitle.toLowerCase().includes(search.toLowerCase());
    const matchFilter = activeFilter === "All" || item.status === activeFilter;
    return matchSearch && matchFilter;
  }).sort((a, b) => {
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "count") return b.count - a.count;
    return a.title.localeCompare(b.title);
  });

  return (
    <div
      data-testid="crud-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric mesh */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full bg-secondary-500/[0.04] dark:bg-secondary-400/[0.03] blur-3xl" />
        <div className="absolute bottom-[5%] right-[10%] w-[450px] h-[450px] rounded-full bg-accent-500/[0.04] dark:bg-accent-400/[0.03] blur-3xl" />
        <div className="absolute top-[60%] left-[-5%] w-[350px] h-[350px] rounded-full bg-tertiary-500/[0.03] dark:bg-tertiary-400/[0.02] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex items-end justify-between mb-6" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
              {modelNamePlural}
            </h1>
            <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
              Browse and manage your {modelNamePlural.toLowerCase()} collection
            </p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-white px-4 py-2.5 text-sm font-medium shadow-sm hover:shadow-md transition-all duration-300"
            style={{ transitionTimingFunction: SPRING }}
            aria-label={`Add new ${modelName}`}
          >
            <Plus weight="bold" className="w-4 h-4" />
            Add {modelName}
          </button>
        </div>

        {/* Toolbar */}
        <div
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
        >
          <div className="relative flex-1">
            <MagnifyingGlass weight="regular" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${modelNamePlural.toLowerCase()}...`}
              className="w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-white/70 dark:bg-primary-900/60 backdrop-blur-sm pl-10 pr-4 py-2.5 text-sm text-primary-800 dark:text-primary-100 placeholder:text-primary-400 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition-all duration-200"
              aria-label="Search records"
            />
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSortBy(sortBy === "name" ? "rating" : sortBy === "rating" ? "count" : "name")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary-200 dark:border-primary-700 bg-white/70 dark:bg-primary-900/60 px-3 py-2.5 text-sm text-primary-600 dark:text-primary-300 hover:border-accent-300 dark:hover:border-accent-700 transition-all duration-200"
              aria-label="Change sort order"
            >
              <CaretUpDown weight="bold" className="w-4 h-4" />
              {sortBy === "name" ? "A–Z" : sortBy === "rating" ? "Rating" : "Popular"}
            </button>

            {/* Filter */}
            <div className="relative">
              <button
                onClick={() => setFilterOpen(!filterOpen)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  activeFilter !== "All"
                    ? "border-accent-300 bg-accent-50 text-accent-700 dark:border-accent-700 dark:bg-accent-900/30 dark:text-accent-300"
                    : "border-primary-200 dark:border-primary-700 bg-white/70 dark:bg-primary-900/60 text-primary-600 dark:text-primary-300"
                }`}
                aria-expanded={filterOpen}
              >
                <FunnelSimple weight="bold" className="w-4 h-4" />
                {activeFilter === "All" ? "Filter" : activeFilter}
              </button>
              {filterOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-40 rounded-lg border border-primary-200 dark:border-primary-700 bg-white dark:bg-primary-900 shadow-lg py-1 z-20"
                  style={{ animation: `scaleIn 0.2s ${SPRING} both`, transformOrigin: "top right" }}
                  role="listbox"
                >
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      role="option"
                      aria-selected={activeFilter === s}
                      onClick={() => { setActiveFilter(s); setFilterOpen(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-primary-700 dark:text-primary-200 hover:bg-primary-50 dark:hover:bg-primary-800 transition-colors"
                    >
                      {activeFilter === s && <Check weight="bold" className="w-3.5 h-3.5 text-accent-500" />}
                      <span className={activeFilter !== s ? "pl-5.5" : ""}>{s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* View toggle */}
            <div className="flex rounded-lg border border-primary-200 dark:border-primary-700 overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2.5 transition-all duration-200 ${viewMode === "grid" ? "bg-accent-500 text-white" : "bg-white/70 dark:bg-primary-900/60 text-primary-500 hover:text-primary-700 dark:hover:text-primary-200"}`}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
              >
                <SquaresFour weight="bold" className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2.5 transition-all duration-200 ${viewMode === "list" ? "bg-accent-500 text-white" : "bg-white/70 dark:bg-primary-900/60 text-primary-500 hover:text-primary-700 dark:hover:text-primary-200"}`}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
              >
                <List weight="bold" className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty state */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 px-4" style={{ animation: `fadeInUp 0.5s ${SPRING} 160ms both` }}>
            <svg width="140" height="110" viewBox="0 0 140 110" fill="none" className="mb-6 opacity-60">
              <rect x="8" y="8" width="56" height="42" rx="8" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" strokeDasharray="5 4" />
              <rect x="76" y="8" width="56" height="42" rx="8" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" strokeDasharray="5 4" />
              <rect x="42" y="60" width="56" height="42" rx="8" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" strokeDasharray="5 4" />
              <circle cx="36" cy="29" r="8" className="fill-primary-200 dark:fill-primary-700" />
              <circle cx="104" cy="29" r="8" className="fill-primary-200 dark:fill-primary-700" />
              <circle cx="70" cy="81" r="8" className="fill-primary-200 dark:fill-primary-700" />
            </svg>
            <p className="text-base font-medium text-primary-700 dark:text-primary-200">No {modelNamePlural.toLowerCase()} found</p>
            <p className="text-sm text-primary-400 dark:text-primary-500 mt-1 mb-4">Create your first {modelName.toLowerCase()} to see it here</p>
            <button className="inline-flex items-center gap-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-white px-4 py-2.5 text-sm font-medium transition-all duration-200">
              <Plus weight="bold" className="w-4 h-4" /> Add {modelName}
            </button>
          </div>
        ) : (
          /* Card grid */
          <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-3"}>
            {filtered.map((item, i) => (
              <div
                key={item.id}
                data-testid="crud-card"
                className={`group relative rounded-xl border border-primary-200/60 dark:border-primary-800/60 bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary-500/[0.06] dark:hover:shadow-primary-950/30 ${
                  viewMode === "list" ? "flex items-center" : ""
                }`}
                style={{
                  animation: `scaleIn 0.4s ${SPRING} ${120 + i * 60}ms both`,
                  transitionTimingFunction: SPRING,
                }}
              >
                {/* Gradient image placeholder */}
                <div className={`relative overflow-hidden ${viewMode === "list" ? "w-24 h-24 flex-shrink-0" : "h-36"}`}>
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-80`} />
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 40%, rgba(255,255,255,0.4) 0%, transparent 60%)" }} />
                  {/* Status badge on image */}
                  {viewMode === "grid" && (
                    <div className="absolute top-3 left-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium backdrop-blur-sm ${STATUS_STYLES[item.status]}`}>
                        {item.status}
                      </span>
                    </div>
                  )}
                  {/* Hover action overlay */}
                  <div className="absolute inset-0 bg-primary-950/0 group-hover:bg-primary-950/20 transition-colors duration-300 flex items-center justify-center">
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300" style={{ transitionTimingFunction: SPRING }}>
                      <button className="p-2 rounded-lg bg-white/90 dark:bg-primary-800/90 backdrop-blur-sm text-primary-700 dark:text-primary-200 hover:bg-white dark:hover:bg-primary-700 shadow-sm transition-all duration-200" aria-label={`Edit ${item.title}`}>
                        <PencilSimple weight="bold" className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg bg-white/90 dark:bg-primary-800/90 backdrop-blur-sm text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-900/40 shadow-sm transition-all duration-200" aria-label={`Delete ${item.title}`}>
                        <TrashSimple weight="bold" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card body */}
                <div className={`p-4 ${viewMode === "list" ? "flex-1 flex items-center justify-between" : ""}`}>
                  <div className={viewMode === "list" ? "flex-1" : ""}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-100 group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors duration-200">
                          {item.title}
                        </h3>
                        <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5">{item.subtitle}</p>
                      </div>
                      {viewMode === "list" && (
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[item.status]}`}>
                          {item.status}
                        </span>
                      )}
                    </div>

                    {/* Meta row */}
                    <div className={`flex items-center gap-3 ${viewMode === "list" ? "mt-1" : "mt-3"}`}>
                      <span className="inline-flex items-center gap-1 text-xs text-secondary-600 dark:text-secondary-400">
                        <Star weight="fill" className="w-3 h-3" /> {item.rating}
                      </span>
                      <span className="text-xs text-primary-400 dark:text-primary-500 tabular-nums">
                        {item.count.toLocaleString()} records
                      </span>
                    </div>

                    {/* Tags */}
                    {viewMode === "grid" && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md text-xs font-medium bg-primary-100 text-primary-600 dark:bg-primary-800 dark:text-primary-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* List mode actions */}
                  {viewMode === "list" && (
                    <div className="flex items-center gap-1 ml-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button className="p-1.5 rounded-md hover:bg-primary-100 dark:hover:bg-primary-700 text-primary-400 hover:text-accent-600 dark:hover:text-accent-400 transition-all duration-200" aria-label={`Edit ${item.title}`}>
                        <PencilSimple weight="bold" className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-error-50 dark:hover:bg-error-900/30 text-primary-400 hover:text-error-600 dark:hover:text-error-400 transition-all duration-200" aria-label={`Delete ${item.title}`}>
                        <TrashSimple weight="bold" className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer count */}
        {filtered.length > 0 && (
          <div className="mt-6 text-center" style={{ animation: `fadeInUp 0.5s ${SPRING} 600ms both` }}>
            <span className="text-sm text-primary-400 dark:text-primary-500">
              Showing {filtered.length} of {ITEMS.length} {modelNamePlural.toLowerCase()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
