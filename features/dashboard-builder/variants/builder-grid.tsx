"use client";

import * as React from "react";
import {
  SquaresFour,
  Plus,
  Trash,
  GearSix,
  ArrowsOutCardinal,
  Eye,
  PencilSimple,
  FloppyDisk,
  ChartLine,
  ChartBar,
  ChartPieSlice,
  Table,
  ListBullets,
  MapPin,
  Lightning,
  X,
  ArrowsOut,
  CaretDown,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DashboardBuilderProps {
  appName?: string;
}

type WidgetType = "stat" | "line" | "bar" | "pie" | "table" | "list" | "map";
type WidgetSize = "1x1" | "2x1" | "2x2" | "1x2";

interface Widget {
  id: string;
  type: WidgetType;
  size: WidgetSize;
  title: string;
  dataSource: string;
  refreshInterval: number;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes gridPulse{0%,100%{opacity:.08}50%{opacity:.16}}
@keyframes scaleIn{0%{opacity:0;transform:scale(.92)}100%{opacity:1;transform:scale(1)}}
@keyframes slideInRight{0%{opacity:0;transform:translateX(16px)}100%{opacity:1;transform:translateX(0)}}`;

const WIDGET_TYPES: { type: WidgetType; label: string; icon: React.ElementType }[] = [
  { type: "stat", label: "Stat Card", icon: Lightning },
  { type: "line", label: "Line Chart", icon: ChartLine },
  { type: "bar", label: "Bar Chart", icon: ChartBar },
  { type: "pie", label: "Pie Chart", icon: ChartPieSlice },
  { type: "table", label: "Table", icon: Table },
  { type: "list", label: "List", icon: ListBullets },
  { type: "map", label: "Map", icon: MapPin },
];

const SIZE_OPTIONS: { value: WidgetSize; label: string; cols: number; rows: number }[] = [
  { value: "1x1", label: "Small", cols: 1, rows: 1 },
  { value: "2x1", label: "Wide", cols: 2, rows: 1 },
  { value: "1x2", label: "Tall", cols: 1, rows: 2 },
  { value: "2x2", label: "Large", cols: 2, rows: 2 },
];

const DATA_SOURCES = ["Sales Pipeline", "User Analytics", "Server Metrics", "Marketing KPIs", "Support Tickets"];

const sizeMap = (s: WidgetSize) => SIZE_OPTIONS.find((o) => o.value === s)!;

let _wid = 0;
const uid = () => `w-${++_wid}-${Date.now()}`;

/* ------------------------------------------------------------------ */
/*  Initial widgets                                                    */
/* ------------------------------------------------------------------ */

const INITIAL_WIDGETS: Widget[] = [
  { id: uid(), type: "stat", size: "1x1", title: "Monthly Revenue", dataSource: "Sales Pipeline", refreshInterval: 30 },
  { id: uid(), type: "line", size: "2x1", title: "User Growth", dataSource: "User Analytics", refreshInterval: 60 },
  { id: uid(), type: "bar", size: "1x1", title: "Support Volume", dataSource: "Support Tickets", refreshInterval: 120 },
  { id: uid(), type: "pie", size: "1x1", title: "Traffic Sources", dataSource: "Marketing KPIs", refreshInterval: 300 },
  { id: uid(), type: "table", size: "2x1", title: "Recent Orders", dataSource: "Sales Pipeline", refreshInterval: 60 },
  { id: uid(), type: "stat", size: "1x1", title: "Active Sessions", dataSource: "Server Metrics", refreshInterval: 15 },
];

/* ------------------------------------------------------------------ */
/*  Mini chart placeholders                                            */
/* ------------------------------------------------------------------ */

function MiniLine() {
  return (
    <svg viewBox="0 0 120 40" className="w-full h-full" fill="none">
      <path d="M0,32 C20,28 30,12 50,18 C70,24 80,8 100,14 C110,16 115,10 120,12" stroke="var(--color-primary-400)" strokeWidth="2" opacity=".7" />
      <path d="M0,32 C20,28 30,12 50,18 C70,24 80,8 100,14 C110,16 115,10 120,12 L120,40 L0,40Z" fill="var(--color-primary-400)" opacity=".1" />
    </svg>
  );
}

function MiniBar() {
  const bars = [60, 80, 45, 90, 70, 55, 85];
  return (
    <svg viewBox="0 0 120 40" className="w-full h-full" fill="none">
      {bars.map((h, i) => (
        <rect key={i} x={4 + i * 17} y={40 - (h / 100) * 36} width="12" rx="2" height={(h / 100) * 36} fill="var(--color-secondary-400)" opacity=".6" />
      ))}
    </svg>
  );
}

function MiniPie() {
  return (
    <svg viewBox="0 0 40 40" className="w-full h-full max-w-[40px] mx-auto">
      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--color-tertiary-300)" strokeWidth="6" strokeDasharray="60 40" opacity=".5" />
      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--color-primary-400)" strokeWidth="6" strokeDasharray="30 70" strokeDashoffset="-60" opacity=".6" />
    </svg>
  );
}

function WidgetPreview({ type }: { type: WidgetType }) {
  switch (type) {
    case "stat":
      return <div className="text-2xl font-semibold text-primary-600 dark:text-primary-300">$48.2K</div>;
    case "line":
      return <MiniLine />;
    case "bar":
      return <MiniBar />;
    case "pie":
      return <MiniPie />;
    case "table":
      return (
        <div className="space-y-1 w-full">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-2">
              <div className="h-2 rounded-full bg-secondary-200 dark:bg-secondary-700" style={{ width: `${40 + i * 15}%` }} />
              <div className="h-2 rounded-full bg-secondary-100 dark:bg-secondary-800 flex-1" />
            </div>
          ))}
        </div>
      );
    case "list":
      return (
        <div className="space-y-1.5 w-full">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-primary-400 dark:bg-primary-500" />
              <div className="h-2 rounded-full bg-secondary-200 dark:bg-secondary-700" style={{ width: `${50 + i * 10}%` }} />
            </div>
          ))}
        </div>
      );
    case "map":
      return (
        <div className="w-full h-full min-h-[32px] rounded bg-gradient-to-br from-tertiary-100 to-tertiary-200 dark:from-tertiary-900 dark:to-tertiary-800 flex items-center justify-center">
          <MapPin weight="duotone" className="w-5 h-5 text-tertiary-500" />
        </div>
      );
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DashboardBuilder({ appName = "Dashboard" }: DashboardBuilderProps) {
  const [widgets, setWidgets] = React.useState<Widget[]>(INITIAL_WIDGETS);
  const [editMode, setEditMode] = React.useState(true);
  const [showAdd, setShowAdd] = React.useState(false);
  const [configId, setConfigId] = React.useState<string | null>(null);
  const [layoutName, setLayoutName] = React.useState("My Dashboard");
  const [saved, setSaved] = React.useState(false);

  const configWidget = widgets.find((w) => w.id === configId);

  const addWidget = (type: WidgetType) => {
    const meta = WIDGET_TYPES.find((t) => t.type === type)!;
    setWidgets((prev) => [...prev, { id: uid(), type, size: "1x1", title: meta.label, dataSource: DATA_SOURCES[0], refreshInterval: 60 }]);
    setShowAdd(false);
  };

  const removeWidget = (id: string) => {
    setWidgets((prev) => prev.filter((w) => w.id !== id));
    if (configId === id) setConfigId(null);
  };

  const updateWidget = (id: string, patch: Partial<Widget>) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div className="flex items-center justify-between mb-6" style={{ animation: `fadeInUp .5s ${SPRING} both` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
            <SquaresFour weight="duotone" className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">{appName} Builder</h1>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">Drag, drop, and configure your layout</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEditMode(!editMode)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300",
              editMode
                ? "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300"
                : "bg-secondary-100 text-secondary-600 dark:bg-secondary-800 dark:text-secondary-300"
            )}
            style={{ transition: `all .3s ${SPRING}` }}
          >
            {editMode ? <PencilSimple weight="bold" className="w-4 h-4" /> : <Eye weight="bold" className="w-4 h-4" />}
            {editMode ? "Editing" : "Viewing"}
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 active:scale-[0.98]"
            style={{ transition: `all .3s ${SPRING}` }}
          >
            <FloppyDisk weight="bold" className="w-4 h-4" />
            {saved ? "Saved!" : "Save"}
          </button>
        </div>
      </div>

      {/* Layout name input */}
      <div className="mb-4" style={{ animation: `fadeInUp .5s ${SPRING} .05s both` }}>
        <input
          value={layoutName}
          onChange={(e) => setLayoutName(e.target.value)}
          className="bg-transparent text-xl font-semibold text-secondary-800 dark:text-secondary-200 border-b-2 border-transparent focus:border-primary-400 dark:focus:border-primary-500 outline-none pb-1 transition-colors"
          placeholder="Dashboard name..."
        />
      </div>

      <div className="flex gap-6">
        {/* Grid */}
        <div className="flex-1">
          {/* Grid background lines (edit mode) */}
          <div className="relative">
            {editMode && (
              <div
                className="absolute inset-0 pointer-events-none rounded-2xl"
                style={{
                  backgroundImage:
                    "linear-gradient(var(--color-secondary-200) 1px, transparent 1px), linear-gradient(90deg, var(--color-secondary-200) 1px, transparent 1px)",
                  backgroundSize: "calc(50% - 8px) 120px",
                  opacity: 0.5,
                  animation: `gridPulse 3s ease-in-out infinite`,
                }}
              />
            )}

            <div className="grid grid-cols-4 gap-4 auto-rows-[140px] relative z-10">
              {widgets.map((w, i) => {
                const s = sizeMap(w.size);
                return (
                  <div
                    key={w.id}
                    className={cn(
                      "group relative rounded-2xl border bg-white/80 dark:bg-secondary-900/60 backdrop-blur-md",
                      "border-secondary-200/60 dark:border-secondary-700/40",
                      "shadow-[0_2px_12px_-2px_var(--color-secondary-300)] dark:shadow-[0_2px_12px_-2px_var(--color-secondary-900)]",
                      "hover:shadow-[0_8px_24px_-4px_var(--color-primary-300)] dark:hover:shadow-[0_8px_24px_-4px_var(--color-primary-900)]",
                      "hover:-translate-y-0.5 active:scale-[0.98]",
                      "overflow-hidden flex flex-col"
                    )}
                    style={{
                      gridColumn: `span ${s.cols}`,
                      gridRow: `span ${s.rows}`,
                      animation: `scaleIn .4s ${SPRING} ${i * 0.06}s both`,
                      transition: `all .3s ${SPRING}`,
                    }}
                  >
                    {/* Widget toolbar (edit mode) */}
                    {editMode && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                        <button
                          onClick={() => {
                            const sizes: WidgetSize[] = ["1x1", "2x1", "1x2", "2x2"];
                            const next = sizes[(sizes.indexOf(w.size) + 1) % sizes.length];
                            updateWidget(w.id, { size: next });
                          }}
                          className="p-1 rounded-md bg-secondary-100/90 dark:bg-secondary-800/90 text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 backdrop-blur-sm"
                          title="Resize"
                        >
                          <ArrowsOut weight="bold" className="w-3.5 h-3.5" />
                        </button>
                        <button
                          className="p-1 rounded-md bg-secondary-100/90 dark:bg-secondary-800/90 text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 backdrop-blur-sm cursor-grab"
                          title="Move"
                        >
                          <ArrowsOutCardinal weight="bold" className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setConfigId(configId === w.id ? null : w.id)}
                          className="p-1 rounded-md bg-secondary-100/90 dark:bg-secondary-800/90 text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 backdrop-blur-sm"
                          title="Configure"
                        >
                          <GearSix weight="bold" className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => removeWidget(w.id)}
                          className="p-1 rounded-md bg-secondary-100/90 dark:bg-secondary-800/90 text-secondary-500 hover:text-red-500 dark:hover:text-red-400 backdrop-blur-sm"
                          title="Remove"
                        >
                          <Trash weight="bold" className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Widget content */}
                    <div className="px-4 pt-3 pb-1 flex items-center justify-between">
                      <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">{w.title}</span>
                      <span className="text-[10px] text-secondary-400 dark:text-secondary-500">{w.size}</span>
                    </div>
                    <div className="flex-1 px-4 pb-3 flex items-center justify-center">
                      <WidgetPreview type={w.type} />
                    </div>
                  </div>
                );
              })}

              {/* Add widget button */}
              {editMode && (
                <button
                  onClick={() => setShowAdd(true)}
                  className="rounded-2xl border-2 border-dashed border-secondary-300 dark:border-secondary-700 flex flex-col items-center justify-center gap-2 text-secondary-400 dark:text-secondary-500 hover:border-primary-400 dark:hover:border-primary-500 hover:text-primary-500 dark:hover:text-primary-400 active:scale-[0.98]"
                  style={{ transition: `all .3s ${SPRING}`, animation: `fadeInUp .4s ${SPRING} ${widgets.length * 0.06}s both` }}
                >
                  <Plus weight="bold" className="w-6 h-6" />
                  <span className="text-sm font-medium">Add Widget</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Config panel */}
        {configWidget && editMode && (
          <div
            className="w-72 shrink-0 rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/50 backdrop-blur-xl p-5 shadow-[0_4px_20px_-4px_var(--color-secondary-300)] dark:shadow-[0_4px_20px_-4px_var(--color-secondary-900)] self-start"
            style={{ animation: `slideInRight .35s ${SPRING} both` }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">Configure Widget</h3>
              <button onClick={() => setConfigId(null)} className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300">
                <X weight="bold" className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1 block">Title</span>
                <input
                  value={configWidget.title}
                  onChange={(e) => updateWidget(configWidget.id, { title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-800 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-400/40"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1 block">Data Source</span>
                <div className="relative">
                  <select
                    value={configWidget.dataSource}
                    onChange={(e) => updateWidget(configWidget.id, { dataSource: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-800 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-400/40 appearance-none pr-8"
                  >
                    {DATA_SOURCES.map((ds) => (
                      <option key={ds} value={ds}>{ds}</option>
                    ))}
                  </select>
                  <CaretDown weight="bold" className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-secondary-400 pointer-events-none" />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1 block">Size</span>
                <div className="grid grid-cols-2 gap-2">
                  {SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => updateWidget(configWidget.id, { size: opt.value })}
                      className={cn(
                        "px-2 py-1.5 rounded-lg text-xs font-medium border transition-all",
                        configWidget.size === opt.value
                          ? "bg-primary-100 border-primary-300 text-primary-700 dark:bg-primary-900/40 dark:border-primary-600 dark:text-primary-300"
                          : "bg-secondary-50 border-secondary-200 text-secondary-500 dark:bg-secondary-800 dark:border-secondary-700 dark:text-secondary-400 hover:border-primary-300 dark:hover:border-primary-600"
                      )}
                      style={{ transition: `all .2s ${SPRING}` }}
                    >
                      {opt.label} ({opt.value})
                    </button>
                  ))}
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1 block">Refresh (seconds)</span>
                <input
                  type="number"
                  min={5}
                  max={3600}
                  value={configWidget.refreshInterval}
                  onChange={(e) => updateWidget(configWidget.id, { refreshInterval: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-800 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-400/40"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Add Widget Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary-950/40 backdrop-blur-sm" onClick={() => setShowAdd(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white/90 dark:bg-secondary-900/90 backdrop-blur-xl rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 shadow-[0_16px_48px_-8px_var(--color-secondary-400)] dark:shadow-[0_16px_48px_-8px_var(--color-secondary-950)] p-6 w-96"
            style={{ animation: `scaleIn .3s ${SPRING} both` }}
          >
            <h3 className="text-base font-semibold text-secondary-800 dark:text-secondary-200 mb-4">Add Widget</h3>
            <div className="grid grid-cols-2 gap-3">
              {WIDGET_TYPES.map((wt, i) => (
                <button
                  key={wt.type}
                  onClick={() => addWidget(wt.type)}
                  className="flex items-center gap-3 p-3 rounded-xl bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 hover:border-primary-400 dark:hover:border-primary-500 hover:-translate-y-0.5 hover:shadow-[0_4px_16px_-4px_var(--color-primary-300)] dark:hover:shadow-[0_4px_16px_-4px_var(--color-primary-900)] active:scale-[0.98] text-left"
                  style={{ animation: `fadeInUp .3s ${SPRING} ${i * 0.04}s both`, transition: `all .25s ${SPRING}` }}
                >
                  <wt.icon weight="duotone" className="w-5 h-5 text-primary-500 dark:text-primary-400 shrink-0" />
                  <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">{wt.label}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowAdd(false)}
              className="mt-4 w-full py-2 rounded-lg text-sm font-medium text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800"
              style={{ transition: `all .2s ${SPRING}` }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
