"use client";

import * as React from "react";
import {
  MagnifyingGlass,
  FunnelSimple,
  SquaresFour,
  List,
  Heart,
  DownloadSimple,
  ShareNetwork,
  X,
  CaretLeft,
  CaretRight,
  CheckSquare,
  Square,
  Trash,
  Image as ImageIcon,
  VideoCamera,
  FileText,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface MediaItem {
  id: string;
  title: string;
  date: string;
  size: string;
  width: number;
  height: number;
  type: "photo" | "video" | "document";
  seed: string;
}

type FilterType = "all" | "photo" | "video" | "document";
type ViewMode = "grid" | "list";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes overlayIn{0%{opacity:0}100%{opacity:1}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const MEDIA_ITEMS: MediaItem[] = [
  { id: "1", title: "Mountain Sunrise", date: "2026-03-28", size: "2.4 MB", width: 600, height: 800, type: "photo", seed: "mountain-sunrise" },
  { id: "2", title: "Urban Architecture", date: "2026-03-27", size: "3.1 MB", width: 800, height: 500, type: "photo", seed: "urban-architecture" },
  { id: "3", title: "Ocean Waves", date: "2026-03-26", size: "1.8 MB", width: 700, height: 700, type: "photo", seed: "ocean-waves" },
  { id: "4", title: "Product Demo", date: "2026-03-25", size: "18.2 MB", width: 800, height: 450, type: "video", seed: "product-demo" },
  { id: "5", title: "Forest Trail", date: "2026-03-24", size: "4.2 MB", width: 500, height: 750, type: "photo", seed: "forest-trail" },
  { id: "6", title: "City Skyline", date: "2026-03-23", size: "2.9 MB", width: 900, height: 500, type: "photo", seed: "city-skyline" },
  { id: "7", title: "Brand Guidelines", date: "2026-03-22", size: "1.2 MB", width: 600, height: 400, type: "document", seed: "brand-guidelines" },
  { id: "8", title: "Desert Dunes", date: "2026-03-21", size: "3.5 MB", width: 800, height: 600, type: "photo", seed: "desert-dunes" },
  { id: "9", title: "Aerial View", date: "2026-03-20", size: "5.1 MB", width: 700, height: 900, type: "photo", seed: "aerial-view" },
  { id: "10", title: "Team Meeting", date: "2026-03-19", size: "22.8 MB", width: 800, height: 450, type: "video", seed: "team-meeting" },
  { id: "11", title: "Botanical Garden", date: "2026-03-18", size: "2.7 MB", width: 600, height: 800, type: "photo", seed: "botanical-garden" },
  { id: "12", title: "Abstract Patterns", date: "2026-03-17", size: "1.9 MB", width: 800, height: 800, type: "photo", seed: "abstract-patterns" },
  { id: "13", title: "Q1 Report", date: "2026-03-16", size: "0.8 MB", width: 600, height: 400, type: "document", seed: "q1-report" },
  { id: "14", title: "Coastal Sunset", date: "2026-03-15", size: "3.8 MB", width: 900, height: 600, type: "photo", seed: "coastal-sunset" },
  { id: "15", title: "Street Photography", date: "2026-03-14", size: "2.2 MB", width: 500, height: 700, type: "photo", seed: "street-photography" },
];

const FILTER_COUNTS = {
  all: MEDIA_ITEMS.length,
  photo: MEDIA_ITEMS.filter((i) => i.type === "photo").length,
  video: MEDIA_ITEMS.filter((i) => i.type === "video").length,
  document: MEDIA_ITEMS.filter((i) => i.type === "document").length,
};

const TYPE_ICONS: Record<string, typeof ImageIcon> = {
  photo: ImageIcon,
  video: VideoCamera,
  document: FileText,
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function GalleryGrid() {
  const [filter, setFilter] = React.useState<FilterType>("all");
  const [view, setView] = React.useState<ViewMode>("grid");
  const [search, setSearch] = React.useState("");
  const [selectMode, setSelectMode] = React.useState(false);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [lightbox, setLightbox] = React.useState<string | null>(null);
  const [loaded, setLoaded] = React.useState<Set<string>>(new Set());

  const filtered = React.useMemo(() => {
    return MEDIA_ITEMS.filter((item) => {
      if (filter !== "all" && item.type !== filter) return false;
      if (search && !item.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [filter, search]);

  const lightboxItem = React.useMemo(
    () => (lightbox ? filtered.find((i) => i.id === lightbox) : null),
    [lightbox, filtered],
  );

  const lightboxIndex = React.useMemo(
    () => (lightbox ? filtered.findIndex((i) => i.id === lightbox) : -1),
    [lightbox, filtered],
  );

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const navigateLightbox = React.useCallback(
    (dir: -1 | 1) => {
      const nextIdx = lightboxIndex + dir;
      if (nextIdx >= 0 && nextIdx < filtered.length) {
        setLightbox(filtered[nextIdx].id);
      }
    },
    [lightboxIndex, filtered],
  );

  React.useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowLeft") navigateLightbox(-1);
      if (e.key === "ArrowRight") navigateLightbox(1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox, navigateLightbox]);

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-secondary-900 dark:text-secondary-50 mb-2">
          Media Gallery
        </h1>
        <p className="text-secondary-500 dark:text-secondary-400">
          {filtered.length} items {filter !== "all" ? `in ${filter}s` : "total"}
        </p>
      </div>

      {/* Toolbar */}
      <div className="max-w-7xl mx-auto mb-6 flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <MagnifyingGlass
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400 dark:text-secondary-500"
          />
          <input
            type="text"
            placeholder="Search media..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700 text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/40 transition-all"
            aria-label="Search media"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700 p-1">
          {(["all", "photo", "video", "document"] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all",
                filter === f
                  ? "bg-primary-500 text-white shadow-sm"
                  : "text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800",
              )}
              style={{ transition: `all 0.3s ${SPRING}` }}
            >
              {f} ({FILTER_COUNTS[f]})
            </button>
          ))}
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700 p-1">
          {([
            { mode: "grid" as ViewMode, Icon: SquaresFour },
            { mode: "list" as ViewMode, Icon: List },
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

        {/* Select mode */}
        <button
          onClick={() => {
            setSelectMode(!selectMode);
            if (selectMode) setSelected(new Set());
          }}
          className={cn(
            "px-4 py-2.5 rounded-xl text-sm font-medium transition-all border",
            selectMode
              ? "bg-primary-500 text-white border-primary-500"
              : "bg-white dark:bg-secondary-900 border-secondary-200 dark:border-secondary-700 text-secondary-600 dark:text-secondary-400 hover:border-primary-300",
          )}
        >
          <FunnelSimple size={16} className="inline mr-1.5" />
          {selectMode ? `${selected.size} selected` : "Select"}
        </button>

        {selectMode && selected.size > 0 && (
          <button
            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-tertiary-500/10 text-tertiary-600 dark:text-tertiary-400 border border-tertiary-300 dark:border-tertiary-700 hover:bg-tertiary-500/20 transition-all"
            aria-label="Delete selected"
          >
            <Trash size={16} className="inline mr-1.5" />
            Delete ({selected.size})
          </button>
        )}
      </div>

      {/* Grid / List */}
      {view === "grid" ? (
        <div
          className="max-w-7xl mx-auto"
          style={{ columns: "3 280px", columnGap: "1rem" }}
        >
          {filtered.map((item, idx) => {
            const isLoaded = loaded.has(item.id);
            const isSelected = selected.has(item.id);
            const TypeIcon = TYPE_ICONS[item.type];
            return (
              <div
                key={item.id}
                className="break-inside-avoid mb-4 group relative rounded-2xl overflow-hidden bg-white dark:bg-secondary-900 border border-secondary-200/60 dark:border-secondary-800/60 shadow-sm hover:shadow-lg transition-all"
                style={{
                  animation: `fadeInUp 0.5s ${SPRING} ${idx * 40}ms both`,
                  transition: `box-shadow 0.4s ${SPRING}, transform 0.3s ${SPRING}`,
                }}
              >
                {/* Image */}
                <div className="relative overflow-hidden cursor-pointer" onClick={() => !selectMode && setLightbox(item.id)}>
                  {!isLoaded && (
                    <div
                      className="absolute inset-0 bg-gradient-to-r from-secondary-200 via-secondary-100 to-secondary-200 dark:from-secondary-800 dark:via-secondary-700 dark:to-secondary-800"
                      style={{
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.5s infinite linear",
                      }}
                    />
                  )}
                  <img
                    src={`https://picsum.photos/seed/${item.seed}/${item.width}/${item.height}`}
                    alt={item.title}
                    className={cn(
                      "w-full block transition-all duration-500",
                      isLoaded ? "opacity-100" : "opacity-0",
                    )}
                    style={{ transition: `opacity 0.5s ${SPRING}, transform 0.6s ${SPRING}` }}
                    loading="lazy"
                    onLoad={() => setLoaded((p) => new Set(p).add(item.id))}
                  />

                  {/* Hover overlay */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-secondary-950/80 via-secondary-950/20 to-transparent opacity-0 group-hover:opacity-100 flex flex-col justify-end p-4"
                    style={{ transition: `opacity 0.3s ${SPRING}` }}
                  >
                    <div className="flex items-center gap-1.5 mb-2">
                      <TypeIcon size={14} className="text-secondary-300" weight="fill" />
                      <span className="text-xs text-secondary-300 uppercase tracking-wide">{item.type}</span>
                    </div>
                    <p className="text-white font-semibold text-sm mb-1">{item.title}</p>
                    <p className="text-secondary-300 text-xs">{item.date} &middot; {item.size}</p>
                    <div className="flex items-center gap-2 mt-3">
                      {[
                        { Icon: Heart, label: "Favorite" },
                        { Icon: DownloadSimple, label: "Download" },
                        { Icon: ShareNetwork, label: "Share" },
                      ].map(({ Icon, label }) => (
                        <button
                          key={label}
                          onClick={(e) => e.stopPropagation()}
                          className="p-2 rounded-lg bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition-all active:scale-[0.98]"
                          aria-label={label}
                        >
                          <Icon size={16} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Select checkbox */}
                  {selectMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelect(item.id);
                      }}
                      className="absolute top-3 left-3 p-1 rounded-lg bg-white/80 dark:bg-secondary-900/80 backdrop-blur-sm"
                      aria-label={isSelected ? "Deselect" : "Select"}
                    >
                      {isSelected ? (
                        <CheckSquare size={20} className="text-primary-500" weight="fill" />
                      ) : (
                        <Square size={20} className="text-secondary-400" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List view */
        <div className="max-w-7xl mx-auto space-y-2">
          {filtered.map((item, idx) => {
            const isSelected = selected.has(item.id);
            const TypeIcon = TYPE_ICONS[item.type];
            return (
              <div
                key={item.id}
                onClick={() => !selectMode && setLightbox(item.id)}
                className="flex items-center gap-4 p-3 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200/60 dark:border-secondary-800/60 hover:shadow-md cursor-pointer group transition-all active:scale-[0.998]"
                style={{ animation: `fadeInUp 0.4s ${SPRING} ${idx * 30}ms both` }}
              >
                {selectMode && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSelect(item.id);
                    }}
                    aria-label={isSelected ? "Deselect" : "Select"}
                  >
                    {isSelected ? (
                      <CheckSquare size={20} className="text-primary-500" weight="fill" />
                    ) : (
                      <Square size={20} className="text-secondary-400" />
                    )}
                  </button>
                )}
                <img
                  src={`https://picsum.photos/seed/${item.seed}/80/80`}
                  alt={item.title}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                  loading="lazy"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 truncate">{item.title}</p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400">{item.date}</p>
                </div>
                <div className="flex items-center gap-1.5 text-secondary-400">
                  <TypeIcon size={16} />
                  <span className="text-xs uppercase">{item.type}</span>
                </div>
                <span className="text-xs text-secondary-400 dark:text-secondary-500 w-16 text-right">{item.size}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {[Heart, DownloadSimple, ShareNetwork].map((Icon, i) => (
                    <button
                      key={i}
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 rounded-lg text-secondary-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-all"
                    >
                      <Icon size={16} />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && lightboxItem && (
        <div
          role="dialog"
          aria-label="Image lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ animation: `overlayIn 0.25s ${SPRING} both` }}
          onClick={() => setLightbox(null)}
        >
          <div className="absolute inset-0 bg-secondary-950/90 backdrop-blur-md" />
          <div
            className="relative max-w-5xl max-h-[85vh] mx-4"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: `scaleIn 0.35s ${SPRING} both` }}
          >
            <img
              src={`https://picsum.photos/seed/${lightboxItem.seed}/${lightboxItem.width}/${lightboxItem.height}`}
              alt={lightboxItem.title}
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
            />

            {/* Caption */}
            <div className="absolute bottom-0 left-0 right-0 p-5 rounded-b-2xl bg-gradient-to-t from-secondary-950/80 to-transparent">
              <p className="text-white font-semibold">{lightboxItem.title}</p>
              <p className="text-secondary-300 text-sm">{lightboxItem.date} &middot; {lightboxItem.size} &middot; {lightboxItem.width}&times;{lightboxItem.height}</p>
            </div>

            {/* Controls */}
            <button
              onClick={() => setLightbox(null)}
              className="absolute -top-3 -right-3 p-2.5 rounded-full bg-white/10 backdrop-blur-xl text-white hover:bg-white/20 transition-all focus-visible:ring-2 focus-visible:ring-primary-400"
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>

            {lightboxIndex > 0 && (
              <button
                onClick={() => navigateLightbox(-1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 backdrop-blur-xl text-white hover:bg-white/20 transition-all focus-visible:ring-2 focus-visible:ring-primary-400"
                aria-label="Previous image"
              >
                <CaretLeft size={24} />
              </button>
            )}

            {lightboxIndex < filtered.length - 1 && (
              <button
                onClick={() => navigateLightbox(1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 backdrop-blur-xl text-white hover:bg-white/20 transition-all focus-visible:ring-2 focus-visible:ring-primary-400"
                aria-label="Next image"
              >
                <CaretRight size={24} />
              </button>
            )}

            {/* Counter */}
            <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-xl text-white text-sm">
              {lightboxIndex + 1} of {filtered.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
