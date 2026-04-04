"use client";

import * as React from "react";
import {
  SquaresFour,
  MagnifyingGlass,
  ChartLine,
  ChartBar,
  ChartPieSlice,
  ChartDonut,
  Table,
  ListBullets,
  Lightning,
  Gauge,
  TrendUp,
  TextT,
  Image,
  MinusCircle,
  ArrowsOutLineVertical,
  DotsSixVertical,
  Star,
  Plus,
  X,
  CaretDown,
  Eye,
  Sparkle,
  FunnelSimple,
  Activity,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface WidgetLibraryProps {
  appName?: string;
}

type WidgetCategory = "charts" | "data" | "metrics" | "utility";

interface LibraryWidget {
  id: string;
  name: string;
  description: string;
  category: WidgetCategory;
  icon: React.ElementType;
  sizes: string[];
  popular: boolean;
  custom?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(.92)}100%{opacity:1;transform:scale(1)}}
@keyframes slideInRight{0%{opacity:0;transform:translateX(12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`;

const CATEGORIES: { value: WidgetCategory | "all"; label: string; count: number }[] = [
  { value: "all", label: "All Widgets", count: 0 },
  { value: "charts", label: "Charts", count: 5 },
  { value: "data", label: "Data", count: 3 },
  { value: "metrics", label: "Metrics", count: 3 },
  { value: "utility", label: "Utility", count: 4 },
];

const WIDGETS: LibraryWidget[] = [
  // Charts
  { id: "line-chart", name: "Line Chart", description: "Trend visualization over time with multiple series support", category: "charts", icon: ChartLine, sizes: ["2x1", "2x2"], popular: true },
  { id: "bar-chart", name: "Bar Chart", description: "Comparative data with vertical or horizontal bars", category: "charts", icon: ChartBar, sizes: ["2x1", "2x2"], popular: true },
  { id: "area-chart", name: "Area Chart", description: "Filled line chart showing volume and trends", category: "charts", icon: Activity, sizes: ["2x1", "2x2"], popular: false },
  { id: "pie-chart", name: "Pie Chart", description: "Proportional breakdown of categorical data", category: "charts", icon: ChartPieSlice, sizes: ["1x1", "2x1"], popular: false },
  { id: "donut-chart", name: "Donut Chart", description: "Ring chart with center label for key metric", category: "charts", icon: ChartDonut, sizes: ["1x1", "2x1"], popular: true },
  // Data
  { id: "data-table", name: "Data Table", description: "Sortable, paginated table with column configuration", category: "data", icon: Table, sizes: ["2x1", "2x2"], popular: true },
  { id: "data-list", name: "List View", description: "Compact scrollable list with icons and metadata", category: "data", icon: ListBullets, sizes: ["1x1", "1x2", "2x1"], popular: false },
  { id: "data-feed", name: "Activity Feed", description: "Real-time event stream with type-coded indicators", category: "data", icon: FunnelSimple, sizes: ["1x2", "2x2"], popular: false },
  // Metrics
  { id: "stat-card", name: "Stat Card", description: "Single KPI with trend indicator and sparkline", category: "metrics", icon: Lightning, sizes: ["1x1"], popular: true },
  { id: "gauge", name: "Gauge", description: "Radial progress indicator for bounded metrics", category: "metrics", icon: Gauge, sizes: ["1x1"], popular: false },
  { id: "progress-bar", name: "Progress Bar", description: "Linear progress toward a target or quota", category: "metrics", icon: TrendUp, sizes: ["1x1", "2x1"], popular: false },
  // Utility
  { id: "text-block", name: "Text Block", description: "Rich text area for notes, labels, or markdown content", category: "utility", icon: TextT, sizes: ["1x1", "2x1"], popular: false },
  { id: "image-widget", name: "Image", description: "Static image, logo, or visual embed", category: "utility", icon: Image, sizes: ["1x1", "2x1", "2x2"], popular: false },
  { id: "divider", name: "Divider", description: "Horizontal separator between dashboard sections", category: "utility", icon: MinusCircle, sizes: ["2x1"], popular: false },
  { id: "spacer", name: "Spacer", description: "Empty space for layout control and breathing room", category: "utility", icon: ArrowsOutLineVertical, sizes: ["1x1"], popular: false },
];

CATEGORIES[0].count = WIDGETS.filter((w) => !w.custom).length;

const DATA_SOURCES = ["Sales Pipeline", "User Analytics", "Server Metrics", "Marketing KPIs", "Support Tickets", "Custom API"];

/* ------------------------------------------------------------------ */
/*  Widget mini previews                                               */
/* ------------------------------------------------------------------ */

function MiniPreview({ widget }: { widget: LibraryWidget }) {
  switch (widget.category) {
    case "charts":
      return (
        <svg viewBox="0 0 80 32" className="w-full h-full" fill="none">
          <path d="M0,24 C15,20 25,8 40,14 C55,20 65,6 80,10" stroke="var(--color-primary-400)" strokeWidth="1.5" opacity=".7" />
          <path d="M0,24 C15,20 25,8 40,14 C55,20 65,6 80,10 L80,32 L0,32Z" fill="var(--color-primary-400)" opacity=".1" />
        </svg>
      );
    case "data":
      return (
        <div className="space-y-1 w-full">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-1.5">
              <div className="h-1.5 rounded-full bg-secondary-300 dark:bg-secondary-600" style={{ width: `${30 + i * 15}%` }} />
              <div className="h-1.5 rounded-full bg-secondary-200 dark:bg-secondary-700 flex-1" />
            </div>
          ))}
        </div>
      );
    case "metrics":
      return (
        <div className="flex items-end gap-0.5 h-full">
          {[40, 65, 50, 80, 60, 75, 90].map((h, i) => (
            <div key={i} className="flex-1 rounded-sm bg-primary-400/50 dark:bg-primary-500/40" style={{ height: `${h}%` }} />
          ))}
        </div>
      );
    case "utility":
      return (
        <div className="w-full h-full flex items-center justify-center">
          <widget.icon weight="duotone" className="w-5 h-5 text-secondary-300 dark:text-secondary-600" />
        </div>
      );
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function WidgetLibrary({ appName = "Widgets" }: WidgetLibraryProps) {
  const [category, setCategory] = React.useState<WidgetCategory | "all">("all");
  const [search, setSearch] = React.useState("");
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [showCreate, setShowCreate] = React.useState(false);
  const [customWidgets, setCustomWidgets] = React.useState<LibraryWidget[]>([]);
  const [formName, setFormName] = React.useState("");
  const [formType, setFormType] = React.useState<WidgetCategory>("charts");
  const [formSource, setFormSource] = React.useState(DATA_SOURCES[0]);

  const allWidgets = [...WIDGETS, ...customWidgets];
  const filtered = allWidgets.filter((w) => {
    if (category !== "all" && w.category !== category && !w.custom) return false;
    if (category !== "all" && w.custom && w.category !== category) return false;
    if (search && !w.name.toLowerCase().includes(search.toLowerCase()) && !w.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const popular = WIDGETS.filter((w) => w.popular);

  const handleCreate = () => {
    if (!formName.trim()) return;
    const newWidget: LibraryWidget = {
      id: `custom-${Date.now()}`,
      name: formName,
      description: `Custom ${formType} widget connected to ${formSource}`,
      category: formType,
      icon: Sparkle,
      sizes: ["1x1", "2x1"],
      popular: false,
      custom: true,
    };
    setCustomWidgets((prev) => [...prev, newWidget]);
    setFormName("");
    setShowCreate(false);
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 flex">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Sidebar */}
      <div
        className="w-64 shrink-0 border-r border-secondary-200/60 dark:border-secondary-700/40 bg-white/50 dark:bg-secondary-900/30 backdrop-blur-md p-5 flex flex-col"
        style={{ animation: `fadeInUp .4s ${SPRING} both` }}
      >
        <div className="flex items-center gap-2 mb-6">
          <SquaresFour weight="duotone" className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">Widget Library</h2>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <MagnifyingGlass weight="bold" className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-secondary-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search widgets..."
            className="w-full pl-8 pr-3 py-2 rounded-lg bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-xs text-secondary-800 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-400/30 placeholder:text-secondary-400"
          />
        </div>

        {/* Categories */}
        <nav className="space-y-1 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all",
                category === cat.value
                  ? "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300"
                  : "text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800"
              )}
              style={{ transition: `all .2s ${SPRING}` }}
            >
              <span>{cat.label}</span>
              <span className="text-[10px] tabular-nums">{cat.count}</span>
            </button>
          ))}
        </nav>

        {/* Recommended */}
        <div className="mb-6">
          <h3 className="text-[10px] font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wider mb-2">Popular</h3>
          <div className="space-y-1">
            {popular.map((w) => (
              <div
                key={w.id}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 cursor-pointer"
                style={{ transition: `all .2s ${SPRING}` }}
              >
                <Star weight="fill" className="w-3 h-3 text-primary-400 dark:text-primary-500 shrink-0" />
                <span className="text-xs text-secondary-600 dark:text-secondary-400">{w.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Custom widgets */}
        {customWidgets.length > 0 && (
          <div className="mb-6">
            <h3 className="text-[10px] font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wider mb-2">Custom</h3>
            <div className="space-y-1">
              {customWidgets.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800"
                  style={{ transition: `all .2s ${SPRING}` }}
                >
                  <Sparkle weight="fill" className="w-3 h-3 text-tertiary-400 dark:text-tertiary-500 shrink-0" />
                  <span className="text-xs text-secondary-600 dark:text-secondary-400">{w.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto">
          <button
            onClick={() => setShowCreate(true)}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium border-2 border-dashed border-secondary-300 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 hover:border-primary-400 dark:hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 active:scale-[0.98]"
            style={{ transition: `all .3s ${SPRING}` }}
          >
            <Plus weight="bold" className="w-3.5 h-3.5" />
            Create Custom Widget
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-5" style={{ animation: `fadeInUp .4s ${SPRING} .05s both` }}>
          <h1 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
            {category === "all" ? "All Widgets" : CATEGORIES.find((c) => c.value === category)?.label}
            <span className="ml-2 text-sm font-normal text-secondary-400">({filtered.length})</span>
          </h1>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {filtered.map((widget, i) => (
            <div
              key={widget.id}
              className={cn(
                "group relative rounded-2xl border bg-white/80 dark:bg-secondary-900/60 backdrop-blur-md overflow-hidden",
                "border-secondary-200/60 dark:border-secondary-700/40",
                "shadow-[0_2px_12px_-2px_var(--color-secondary-300)] dark:shadow-[0_2px_12px_-2px_var(--color-secondary-900)]",
                "hover:shadow-[0_8px_24px_-4px_var(--color-primary-300)] dark:hover:shadow-[0_8px_24px_-4px_var(--color-primary-900)]",
                "hover:-translate-y-1 active:scale-[0.98] cursor-grab"
              )}
              style={{ animation: `fadeInUp .35s ${SPRING} ${i * 0.04}s both`, transition: `all .3s ${SPRING}` }}
              onMouseEnter={() => setHoveredId(widget.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {/* Drag handle */}
              <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <DotsSixVertical weight="bold" className="w-4 h-4 text-secondary-400 dark:text-secondary-500" />
              </div>

              {/* Popular badge */}
              {widget.popular && (
                <div className="absolute top-3 right-3 z-10">
                  <Star weight="fill" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
                </div>
              )}

              {/* Custom badge */}
              {widget.custom && (
                <div className="absolute top-3 right-3 z-10 px-1.5 py-0.5 rounded-full bg-tertiary-100 dark:bg-tertiary-900/40 text-[9px] font-semibold text-tertiary-600 dark:text-tertiary-400 uppercase tracking-wider">
                  Custom
                </div>
              )}

              {/* Preview area */}
              <div className="h-20 mx-4 mt-4 mb-2 rounded-lg bg-secondary-50 dark:bg-secondary-800/40 p-2 flex items-center justify-center overflow-hidden">
                {hoveredId === widget.id ? (
                  <div className="w-full h-full" style={{ animation: `scaleIn .25s ${SPRING} both` }}>
                    <MiniPreview widget={widget} />
                  </div>
                ) : (
                  <widget.icon weight="duotone" className="w-8 h-8 text-secondary-300 dark:text-secondary-600" />
                )}
              </div>

              {/* Info */}
              <div className="px-4 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <widget.icon weight="bold" className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400 shrink-0" />
                  <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">{widget.name}</h3>
                </div>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-3 line-clamp-2">{widget.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {widget.sizes.map((size) => (
                      <span
                        key={size}
                        className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-secondary-100 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400 border border-secondary-200/50 dark:border-secondary-700/30"
                      >
                        {size}
                      </span>
                    ))}
                  </div>
                  <button
                    className="p-1.5 rounded-lg text-secondary-400 hover:text-primary-500 dark:hover:text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ transition: `all .2s ${SPRING}` }}
                  >
                    <Eye weight="bold" className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create custom widget modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary-950/40 backdrop-blur-sm" onClick={() => setShowCreate(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white/90 dark:bg-secondary-900/90 backdrop-blur-xl rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 shadow-[0_16px_48px_-8px_var(--color-secondary-400)] dark:shadow-[0_16px_48px_-8px_var(--color-secondary-950)] p-6 w-96"
            style={{ animation: `scaleIn .3s ${SPRING} both` }}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-secondary-800 dark:text-secondary-200">Create Custom Widget</h3>
              <button onClick={() => setShowCreate(false)} className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300">
                <X weight="bold" className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1 block">Widget Name</span>
                <input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="My Custom Widget"
                  className="w-full px-3 py-2 rounded-lg bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-800 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-400/40 placeholder:text-secondary-400"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1 block">Type</span>
                <div className="relative">
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as WidgetCategory)}
                    className="w-full px-3 py-2 rounded-lg bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-800 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-400/40 appearance-none pr-8"
                  >
                    <option value="charts">Chart</option>
                    <option value="data">Data</option>
                    <option value="metrics">Metric</option>
                    <option value="utility">Utility</option>
                  </select>
                  <CaretDown weight="bold" className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-secondary-400 pointer-events-none" />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1 block">Data Source</span>
                <div className="relative">
                  <select
                    value={formSource}
                    onChange={(e) => setFormSource(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-800 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-400/40 appearance-none pr-8"
                  >
                    {DATA_SOURCES.map((ds) => (
                      <option key={ds} value={ds}>{ds}</option>
                    ))}
                  </select>
                  <CaretDown weight="bold" className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-secondary-400 pointer-events-none" />
                </div>
              </label>

              <button
                onClick={handleCreate}
                className="w-full py-2.5 rounded-xl text-sm font-semibold bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 active:scale-[0.98] shadow-[0_2px_8px_-2px_var(--color-primary-400)] disabled:opacity-50"
                style={{ transition: `all .3s ${SPRING}` }}
                disabled={!formName.trim()}
              >
                Create Widget
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
