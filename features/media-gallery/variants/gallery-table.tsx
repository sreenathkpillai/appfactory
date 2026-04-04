"use client";

import * as React from "react";
import {
  MagnifyingGlass,
  SortAscending,
  SortDescending,
  SquaresFour,
  List,
  Image as ImageIcon,
  VideoCamera,
  FileText,
  MusicNote,
  Eye,
  DownloadSimple,
  PencilSimple,
  Trash,
  CheckSquare,
  Square,
  CloudArrowUp,
  CaretUp,
  CaretDown,
  FunnelSimple,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type FileType = "image" | "video" | "document" | "audio";
type SortField = "name" | "type" | "size" | "dimensions" | "uploaded";
type SortDir = "asc" | "desc";
type ViewMode = "table" | "grid";

interface MediaFile {
  id: string;
  name: string;
  type: FileType;
  sizeMB: number;
  width: number;
  height: number;
  uploaded: string;
  seed: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:200px}}
@keyframes barFill{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const FILES: MediaFile[] = [
  { id: "1", name: "hero-banner.jpg", type: "image", sizeMB: 3.2, width: 1920, height: 1080, uploaded: "2026-04-02", seed: "hero-banner" },
  { id: "2", name: "product-showcase.png", type: "image", sizeMB: 4.8, width: 2400, height: 1600, uploaded: "2026-04-01", seed: "product-showcase" },
  { id: "3", name: "onboarding-flow.mp4", type: "video", sizeMB: 28.4, width: 1920, height: 1080, uploaded: "2026-03-31", seed: "onboarding-flow" },
  { id: "4", name: "brand-guidelines.pdf", type: "document", sizeMB: 1.1, width: 0, height: 0, uploaded: "2026-03-30", seed: "brand-guidelines-doc" },
  { id: "5", name: "team-photo.jpg", type: "image", sizeMB: 2.7, width: 3000, height: 2000, uploaded: "2026-03-29", seed: "team-photo" },
  { id: "6", name: "notification-chime.mp3", type: "audio", sizeMB: 0.3, width: 0, height: 0, uploaded: "2026-03-28", seed: "notification-chime" },
  { id: "7", name: "dashboard-mockup.png", type: "image", sizeMB: 5.1, width: 2560, height: 1440, uploaded: "2026-03-27", seed: "dashboard-mockup" },
  { id: "8", name: "tutorial-intro.mp4", type: "video", sizeMB: 42.6, width: 1920, height: 1080, uploaded: "2026-03-26", seed: "tutorial-intro" },
  { id: "9", name: "icon-set.svg", type: "image", sizeMB: 0.2, width: 512, height: 512, uploaded: "2026-03-25", seed: "icon-set" },
  { id: "10", name: "quarterly-report.pdf", type: "document", sizeMB: 2.4, width: 0, height: 0, uploaded: "2026-03-24", seed: "quarterly-report" },
  { id: "11", name: "background-music.mp3", type: "audio", sizeMB: 4.8, width: 0, height: 0, uploaded: "2026-03-23", seed: "background-music" },
  { id: "12", name: "feature-preview.jpg", type: "image", sizeMB: 1.9, width: 1600, height: 900, uploaded: "2026-03-22", seed: "feature-preview" },
  { id: "13", name: "user-testimonial.mp4", type: "video", sizeMB: 18.7, width: 1280, height: 720, uploaded: "2026-03-21", seed: "user-testimonial" },
  { id: "14", name: "logo-variants.png", type: "image", sizeMB: 0.8, width: 800, height: 400, uploaded: "2026-03-20", seed: "logo-variants" },
  { id: "15", name: "api-documentation.pdf", type: "document", sizeMB: 0.6, width: 0, height: 0, uploaded: "2026-03-19", seed: "api-documentation" },
];

const STORAGE_USED = FILES.reduce((sum, f) => sum + f.sizeMB, 0);
const STORAGE_TOTAL = 500;

const TYPE_CONFIG: Record<FileType, { icon: typeof ImageIcon; color: string; darkColor: string }> = {
  image: { icon: ImageIcon, color: "text-primary-500 bg-primary-50", darkColor: "dark:text-primary-400 dark:bg-primary-950/30" },
  video: { icon: VideoCamera, color: "text-tertiary-500 bg-tertiary-50", darkColor: "dark:text-tertiary-400 dark:bg-tertiary-950/30" },
  document: { icon: FileText, color: "text-secondary-500 bg-secondary-100", darkColor: "dark:text-secondary-400 dark:bg-secondary-800" },
  audio: { icon: MusicNote, color: "text-primary-600 bg-primary-100", darkColor: "dark:text-primary-300 dark:bg-primary-900/30" },
};

const COLUMNS: { key: SortField; label: string; className: string }[] = [
  { key: "name", label: "Name", className: "flex-1 min-w-[200px]" },
  { key: "type", label: "Type", className: "w-24" },
  { key: "size", label: "Size", className: "w-24 text-right" },
  { key: "dimensions", label: "Dimensions", className: "w-28 text-right hidden lg:block" },
  { key: "uploaded", label: "Uploaded", className: "w-28 text-right hidden md:block" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatSize(mb: number): string {
  if (mb < 1) return `${Math.round(mb * 1024)} KB`;
  return `${mb.toFixed(1)} MB`;
}

function sortFiles(files: MediaFile[], field: SortField, dir: SortDir): MediaFile[] {
  return [...files].sort((a, b) => {
    let cmp = 0;
    switch (field) {
      case "name": cmp = a.name.localeCompare(b.name); break;
      case "type": cmp = a.type.localeCompare(b.type); break;
      case "size": cmp = a.sizeMB - b.sizeMB; break;
      case "dimensions": cmp = (a.width * a.height) - (b.width * b.height); break;
      case "uploaded": cmp = a.uploaded.localeCompare(b.uploaded); break;
    }
    return dir === "asc" ? cmp : -cmp;
  });
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function GalleryTable() {
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<FileType | "all">("all");
  const [sortField, setSortField] = React.useState<SortField>("uploaded");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [view, setView] = React.useState<ViewMode>("table");
  const [hoveredRow, setHoveredRow] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    let result = FILES;
    if (typeFilter !== "all") result = result.filter((f) => f.type === typeFilter);
    if (search) result = result.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));
    return sortFiles(result, sortField, sortDir);
  }, [search, typeFilter, sortField, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every((f) => selected.has(f.id));

  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((f) => f.id)));
    }
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const SortIcon = sortDir === "asc" ? SortAscending : SortDescending;

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-secondary-900 dark:text-secondary-50">
              Media Library
            </h1>
            <p className="text-secondary-500 dark:text-secondary-400 mt-1">
              {FILES.length} files &middot; {formatSize(STORAGE_USED)} used
            </p>
          </div>
          <button
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 transition-all active:scale-[0.98] shadow-sm shadow-primary-500/20"
            aria-label="Upload files"
          >
            <CloudArrowUp size={18} />
            Upload
          </button>
        </div>

        {/* Storage bar */}
        <div className="mb-6 p-4 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200/60 dark:border-secondary-800/60">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Storage</span>
            <span className="text-sm text-secondary-500 dark:text-secondary-400">
              {formatSize(STORAGE_USED)} / {formatSize(STORAGE_TOTAL)}
            </span>
          </div>
          <div className="h-2 rounded-full bg-secondary-100 dark:bg-secondary-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-600 origin-left"
              style={{
                width: `${(STORAGE_USED / STORAGE_TOTAL) * 100}%`,
                animation: `barFill 1s ${SPRING} both`,
              }}
            />
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <MagnifyingGlass
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400 dark:text-secondary-500"
            />
            <input
              type="text"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700 text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/40 transition-all"
              aria-label="Search files"
            />
          </div>

          {/* Type filter */}
          <div className="flex items-center gap-1 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700 p-1">
            {(["all", "image", "video", "document", "audio"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all",
                  typeFilter === t
                    ? "bg-primary-500 text-white shadow-sm"
                    : "text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800",
                )}
                style={{ transition: `all 0.3s ${SPRING}` }}
              >
                {t === "all" ? "All" : t}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700 p-1">
            {([
              { mode: "table" as ViewMode, Icon: List },
              { mode: "grid" as ViewMode, Icon: SquaresFour },
            ]).map(({ mode, Icon }) => (
              <button
                key={mode}
                onClick={() => setView(mode)}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  view === mode
                    ? "bg-primary-500 text-white"
                    : "text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800",
                )}
                aria-label={`${mode} view`}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>

          {/* Bulk actions */}
          {selected.size > 0 && (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm text-secondary-500 dark:text-secondary-400">{selected.size} selected</span>
              <button className="p-2 rounded-lg text-secondary-500 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-all" aria-label="Download selected">
                <DownloadSimple size={18} />
              </button>
              <button className="p-2 rounded-lg text-secondary-500 hover:text-tertiary-500 hover:bg-tertiary-50 dark:hover:bg-tertiary-950/30 transition-all" aria-label="Delete selected">
                <Trash size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Drag zone hint */}
        <div className="mb-5 border-2 border-dashed border-secondary-200 dark:border-secondary-700 rounded-2xl p-6 text-center hover:border-primary-300 dark:hover:border-primary-700 transition-colors">
          <CloudArrowUp size={28} className="mx-auto text-secondary-300 dark:text-secondary-600 mb-2" />
          <p className="text-sm text-secondary-400 dark:text-secondary-500">
            Drag files here to upload
          </p>
        </div>

        {view === "table" ? (
          /* Table view */
          <div className="bg-white dark:bg-secondary-900 rounded-2xl border border-secondary-200/60 dark:border-secondary-800/60 overflow-hidden shadow-sm">
            {/* Table header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-secondary-100 dark:border-secondary-800 bg-secondary-50/50 dark:bg-secondary-900/50">
              <button
                onClick={toggleAll}
                className="flex-shrink-0"
                aria-label={allSelected ? "Deselect all" : "Select all"}
              >
                {allSelected ? (
                  <CheckSquare size={18} className="text-primary-500" weight="fill" />
                ) : (
                  <Square size={18} className="text-secondary-400" />
                )}
              </button>
              <div className="w-10 flex-shrink-0" />
              {COLUMNS.map((col) => (
                <button
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className={cn(
                    "flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 transition-colors",
                    col.className,
                  )}
                >
                  {col.label}
                  {sortField === col.key && (
                    sortDir === "asc" ? <CaretUp size={12} /> : <CaretDown size={12} />
                  )}
                </button>
              ))}
              <div className="w-28 text-right text-xs font-semibold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
                Actions
              </div>
            </div>

            {/* Table rows */}
            {filtered.map((file, idx) => {
              const cfg = TYPE_CONFIG[file.type];
              const TypeIcon = cfg.icon;
              const isSelected = selected.has(file.id);
              const isHovered = hoveredRow === file.id;

              return (
                <div
                  key={file.id}
                  onMouseEnter={() => setHoveredRow(file.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 border-b border-secondary-50 dark:border-secondary-800/50 transition-colors",
                    isSelected
                      ? "bg-primary-50/50 dark:bg-primary-950/10"
                      : "hover:bg-secondary-50/80 dark:hover:bg-secondary-800/30",
                  )}
                  style={{ animation: `fadeInUp 0.35s ${SPRING} ${idx * 25}ms both` }}
                >
                  <button
                    onClick={() => toggleOne(file.id)}
                    className="flex-shrink-0"
                    aria-label={isSelected ? `Deselect ${file.name}` : `Select ${file.name}`}
                  >
                    {isSelected ? (
                      <CheckSquare size={18} className="text-primary-500" weight="fill" />
                    ) : (
                      <Square size={18} className="text-secondary-300 dark:text-secondary-600" />
                    )}
                  </button>

                  {/* Thumbnail */}
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-secondary-100 dark:bg-secondary-800">
                    {file.type === "image" || file.type === "video" ? (
                      <img
                        src={`https://picsum.photos/seed/${file.seed}/40/40`}
                        alt={file.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className={cn("w-full h-full flex items-center justify-center", cfg.color, cfg.darkColor)}>
                        <TypeIcon size={18} />
                      </div>
                    )}
                  </div>

                  {/* Name */}
                  <div className="flex-1 min-w-[200px]">
                    <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">{file.name}</p>
                  </div>

                  {/* Type */}
                  <div className="w-24">
                    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium", cfg.color, cfg.darkColor)}>
                      <TypeIcon size={12} />
                      {file.type}
                    </span>
                  </div>

                  {/* Size */}
                  <div className="w-24 text-right text-sm text-secondary-500 dark:text-secondary-400">
                    {formatSize(file.sizeMB)}
                  </div>

                  {/* Dimensions */}
                  <div className="w-28 text-right text-sm text-secondary-500 dark:text-secondary-400 hidden lg:block">
                    {file.width > 0 ? `${file.width} x ${file.height}` : "\u2014"}
                  </div>

                  {/* Uploaded */}
                  <div className="w-28 text-right text-sm text-secondary-500 dark:text-secondary-400 hidden md:block">
                    {file.uploaded}
                  </div>

                  {/* Row actions */}
                  <div className="w-28 flex items-center justify-end gap-1">
                    {isHovered ? (
                      <>
                        {[
                          { Icon: Eye, label: "Preview" },
                          { Icon: DownloadSimple, label: "Download" },
                          { Icon: PencilSimple, label: "Rename" },
                          { Icon: Trash, label: "Delete" },
                        ].map(({ Icon, label }) => (
                          <button
                            key={label}
                            className={cn(
                              "p-1.5 rounded-lg transition-all",
                              label === "Delete"
                                ? "text-secondary-400 hover:text-tertiary-500 hover:bg-tertiary-50 dark:hover:bg-tertiary-950/30"
                                : "text-secondary-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/30",
                            )}
                            aria-label={`${label} ${file.name}`}
                          >
                            <Icon size={16} />
                          </button>
                        ))}
                      </>
                    ) : (
                      <div className="w-28" />
                    )}
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="px-4 py-12 text-center">
                <FunnelSimple size={32} className="mx-auto text-secondary-300 dark:text-secondary-600 mb-3" />
                <p className="text-secondary-500 dark:text-secondary-400 text-sm">No files match your filters</p>
              </div>
            )}
          </div>
        ) : (
          /* Grid view */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filtered.map((file, idx) => {
              const cfg = TYPE_CONFIG[file.type];
              const TypeIcon = cfg.icon;
              const isSelected = selected.has(file.id);

              return (
                <div
                  key={file.id}
                  className={cn(
                    "group relative rounded-xl overflow-hidden bg-white dark:bg-secondary-900 border transition-all hover:shadow-md",
                    isSelected
                      ? "border-primary-400 dark:border-primary-600"
                      : "border-secondary-200/60 dark:border-secondary-800/60",
                  )}
                  style={{ animation: `fadeInUp 0.4s ${SPRING} ${idx * 30}ms both` }}
                >
                  <div className="aspect-square bg-secondary-100 dark:bg-secondary-800 relative">
                    {file.type === "image" || file.type === "video" ? (
                      <img
                        src={`https://picsum.photos/seed/${file.seed}/200/200`}
                        alt={file.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className={cn("w-full h-full flex items-center justify-center", cfg.color, cfg.darkColor)}>
                        <TypeIcon size={32} />
                      </div>
                    )}

                    {/* Select checkbox */}
                    <button
                      onClick={() => toggleOne(file.id)}
                      className="absolute top-2 left-2 p-0.5 rounded bg-white/80 dark:bg-secondary-900/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label={isSelected ? `Deselect ${file.name}` : `Select ${file.name}`}
                    >
                      {isSelected ? (
                        <CheckSquare size={18} className="text-primary-500" weight="fill" />
                      ) : (
                        <Square size={18} className="text-secondary-400" />
                      )}
                    </button>

                    {/* Hover actions */}
                    <div className="absolute inset-0 bg-secondary-950/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                      {[Eye, DownloadSimple, Trash].map((Icon, i) => (
                        <button
                          key={i}
                          className="p-2 rounded-lg bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition-all"
                          aria-label={["Preview", "Download", "Delete"][i]}
                        >
                          <Icon size={16} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-secondary-900 dark:text-secondary-100 truncate">{file.name}</p>
                    <p className="text-[10px] text-secondary-400 dark:text-secondary-500 mt-0.5">{formatSize(file.sizeMB)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
