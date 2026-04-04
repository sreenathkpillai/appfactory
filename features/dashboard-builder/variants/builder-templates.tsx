"use client";

import * as React from "react";
import {
  SquaresFour,
  Star,
  StarHalf,
  Eye,
  Copy,
  Plus,
  FunnelSimple,
  MagnifyingGlass,
  ChartLineUp,
  Code,
  Megaphone,
  Headset,
  Briefcase,
  Palette,
  Clock,
  Heart,
  X,
  ArrowLeft,
  ChartBar,
  Table,
  Lightning,
  ListBullets,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DashboardTemplatesProps {
  appName?: string;
}

type TemplateCategory = "business" | "engineering" | "marketing" | "custom";

interface DashboardTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  widgetCount: number;
  icon: React.ElementType;
  accent: string;
  accentDark: string;
  widgets: string[];
  popular: boolean;
}

interface RecentDashboard {
  id: string;
  name: string;
  templateName: string;
  createdAt: string;
  widgetCount: number;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(.92)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes slideUp{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:translateY(0)}}`;

const CATEGORIES: { value: TemplateCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "business", label: "Business" },
  { value: "engineering", label: "Engineering" },
  { value: "marketing", label: "Marketing" },
  { value: "custom", label: "Custom" },
];

const TEMPLATES: DashboardTemplate[] = [
  {
    id: "sales",
    name: "Sales Overview",
    description: "Revenue metrics, pipeline stages, top deals, and conversion funnels for sales teams.",
    category: "business",
    widgetCount: 8,
    icon: ChartLineUp,
    accent: "var(--color-primary-500)",
    accentDark: "var(--color-primary-400)",
    widgets: ["Revenue KPI", "Pipeline Chart", "Top Deals Table", "Conversion Funnel", "Win Rate", "Avg Deal Size", "Monthly Trend", "Team Leaderboard"],
    popular: true,
  },
  {
    id: "engineering",
    name: "Engineering Metrics",
    description: "Deploy frequency, lead time, MTTR, change failure rate, and sprint velocity.",
    category: "engineering",
    widgetCount: 7,
    icon: Code,
    accent: "var(--color-secondary-500)",
    accentDark: "var(--color-secondary-400)",
    widgets: ["Deploy Frequency", "Lead Time", "MTTR", "Change Failure Rate", "Sprint Velocity", "Bug Backlog", "PR Throughput"],
    popular: true,
  },
  {
    id: "marketing",
    name: "Marketing Performance",
    description: "Campaign ROI, channel attribution, content engagement, and audience growth.",
    category: "marketing",
    widgetCount: 6,
    icon: Megaphone,
    accent: "var(--color-tertiary-500)",
    accentDark: "var(--color-tertiary-400)",
    widgets: ["Campaign ROI", "Channel Attribution", "Content Engagement", "Audience Growth", "Email Performance", "Social Reach"],
    popular: false,
  },
  {
    id: "support",
    name: "Support Dashboard",
    description: "Ticket volume, resolution time, CSAT scores, and agent performance.",
    category: "business",
    widgetCount: 7,
    icon: Headset,
    accent: "var(--color-primary-600)",
    accentDark: "var(--color-primary-300)",
    widgets: ["Open Tickets", "Avg Resolution Time", "CSAT Score", "Agent Performance", "Ticket Categories", "SLA Compliance", "Volume Trend"],
    popular: false,
  },
  {
    id: "executive",
    name: "Executive Summary",
    description: "High-level KPIs, revenue trends, team performance, and strategic goals progress.",
    category: "business",
    widgetCount: 9,
    icon: Briefcase,
    accent: "var(--color-secondary-600)",
    accentDark: "var(--color-secondary-300)",
    widgets: ["Revenue", "MRR Growth", "Churn Rate", "NPS Score", "Headcount", "Burn Rate", "Runway", "OKR Progress", "Board Metrics"],
    popular: true,
  },
  {
    id: "design",
    name: "Design System Health",
    description: "Component adoption, accessibility scores, design token usage, and Figma sync status.",
    category: "engineering",
    widgetCount: 5,
    icon: Palette,
    accent: "var(--color-tertiary-600)",
    accentDark: "var(--color-tertiary-300)",
    widgets: ["Component Adoption", "A11y Score", "Token Coverage", "Figma Sync", "Usage Heatmap"],
    popular: false,
  },
];

const RECENT_DASHBOARDS: RecentDashboard[] = [
  { id: "r1", name: "Q1 Sales Review", templateName: "Sales Overview", createdAt: "2 hours ago", widgetCount: 8 },
  { id: "r2", name: "Sprint 14 Retro", templateName: "Engineering Metrics", createdAt: "1 day ago", widgetCount: 6 },
  { id: "r3", name: "Board Deck Metrics", templateName: "Executive Summary", createdAt: "3 days ago", widgetCount: 9 },
];

/* ------------------------------------------------------------------ */
/*  Template preview thumbnail                                         */
/* ------------------------------------------------------------------ */

function TemplateThumbnail({ template }: { template: DashboardTemplate }) {
  const widgetSizes = [
    { w: "45%", h: "30%" }, { w: "50%", h: "30%" },
    { w: "30%", h: "35%" }, { w: "35%", h: "35%" }, { w: "30%", h: "35%" },
    { w: "65%", h: "28%" }, { w: "30%", h: "28%" },
  ];

  return (
    <div className="w-full aspect-[16/10] rounded-xl bg-secondary-100 dark:bg-secondary-800/60 p-2 relative overflow-hidden">
      <div className="flex flex-wrap gap-1 h-full content-start">
        {widgetSizes.slice(0, Math.min(template.widgetCount, 7)).map((size, i) => (
          <div
            key={i}
            className="rounded-md bg-white dark:bg-secondary-700/60 border border-secondary-200/50 dark:border-secondary-600/30"
            style={{
              width: size.w,
              height: size.h,
              opacity: 0.7 + (i % 3) * 0.1,
            }}
          />
        ))}
      </div>
      <div
        className="absolute bottom-0 left-0 right-0 h-1 rounded-b-xl"
        style={{ background: template.accent }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Full-size preview                                                  */
/* ------------------------------------------------------------------ */

function FullPreview({ template, onClose, onUse }: { template: DashboardTemplate; onClose: () => void; onUse: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary-950/50 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/90 dark:bg-secondary-900/90 backdrop-blur-xl rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 shadow-[0_24px_64px_-12px_var(--color-secondary-400)] dark:shadow-[0_24px_64px_-12px_var(--color-secondary-950)] p-6 w-[640px] max-h-[80vh] overflow-y-auto"
        style={{ animation: `scaleIn .3s ${SPRING} both` }}
      >
        <div className="flex items-center justify-between mb-4">
          <button onClick={onClose} className="flex items-center gap-1.5 text-sm text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300">
            <ArrowLeft weight="bold" className="w-4 h-4" />
            Back
          </button>
          <button onClick={onClose} className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300">
            <X weight="bold" className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: `color-mix(in srgb, ${template.accent} 15%, transparent)` }}>
            <template.icon weight="duotone" className="w-6 h-6" style={{ color: template.accent }} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-secondary-900 dark:text-secondary-100">{template.name}</h2>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">{template.description}</p>
          </div>
        </div>

        <h4 className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider mb-3">
          Included Widgets ({template.widgetCount})
        </h4>
        <div className="grid grid-cols-2 gap-2 mb-6">
          {template.widgets.map((w, i) => {
            const icons = [Lightning, ChartBar, Table, ChartLineUp, ListBullets];
            const Icon = icons[i % icons.length];
            return (
              <div
                key={w}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-secondary-50 dark:bg-secondary-800/50 border border-secondary-200/50 dark:border-secondary-700/30"
                style={{ animation: `fadeInUp .3s ${SPRING} ${i * 0.04}s both` }}
              >
                <Icon weight="duotone" className="w-4 h-4 text-secondary-400 dark:text-secondary-500 shrink-0" />
                <span className="text-sm text-secondary-700 dark:text-secondary-300">{w}</span>
              </div>
            );
          })}
        </div>

        <button
          onClick={onUse}
          className="w-full py-2.5 rounded-xl text-sm font-semibold bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 active:scale-[0.98] shadow-[0_2px_8px_-2px_var(--color-primary-400)]"
          style={{ transition: `all .3s ${SPRING}` }}
        >
          Use This Template
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DashboardTemplates({ appName = "Dashboard" }: DashboardTemplatesProps) {
  const [category, setCategory] = React.useState<TemplateCategory | "all">("all");
  const [search, setSearch] = React.useState("");
  const [favorites, setFavorites] = React.useState<Set<string>>(new Set(["sales", "executive"]));
  const [previewId, setPreviewId] = React.useState<string | null>(null);
  const [created, setCreated] = React.useState<string | null>(null);

  const filtered = TEMPLATES.filter((t) => {
    if (category !== "all" && t.category !== category) return false;
    if (search && !t.name.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const previewTemplate = TEMPLATES.find((t) => t.id === previewId);

  const toggleFav = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleUse = (name: string) => {
    setCreated(name);
    setPreviewId(null);
    setTimeout(() => setCreated(null), 3000);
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
            <h1 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">{appName} Templates</h1>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">Start from a template or build from scratch</p>
          </div>
        </div>
        <button
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 active:scale-[0.98] shadow-[0_2px_8px_-2px_var(--color-primary-400)]"
          style={{ transition: `all .3s ${SPRING}` }}
        >
          <Plus weight="bold" className="w-4 h-4" />
          Start from Scratch
        </button>
      </div>

      {/* Toast */}
      {created && (
        <div
          className="fixed top-6 right-6 z-50 px-4 py-3 rounded-xl bg-primary-600 text-white text-sm font-medium shadow-[0_8px_24px_-4px_var(--color-primary-400)]"
          style={{ animation: `slideUp .4s ${SPRING} both` }}
        >
          Created &ldquo;{created}&rdquo; dashboard
        </div>
      )}

      {/* Search + Filters */}
      <div className="flex items-center gap-3 mb-6" style={{ animation: `fadeInUp .5s ${SPRING} .05s both` }}>
        <div className="relative flex-1 max-w-sm">
          <MagnifyingGlass weight="bold" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-800 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-400/40 placeholder:text-secondary-400"
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                category === cat.value
                  ? "bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300"
                  : "text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300"
              )}
              style={{ transition: `all .25s ${SPRING}` }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Template grid */}
      <div className="grid grid-cols-3 gap-5 mb-10">
        {filtered.map((tmpl, i) => (
          <div
            key={tmpl.id}
            className={cn(
              "group relative rounded-2xl border bg-white/80 dark:bg-secondary-900/60 backdrop-blur-md overflow-hidden",
              "border-secondary-200/60 dark:border-secondary-700/40",
              "shadow-[0_2px_12px_-2px_var(--color-secondary-300)] dark:shadow-[0_2px_12px_-2px_var(--color-secondary-900)]",
              "hover:shadow-[0_8px_24px_-4px_var(--color-primary-300)] dark:hover:shadow-[0_8px_24px_-4px_var(--color-primary-900)]",
              "hover:-translate-y-1 active:scale-[0.98]"
            )}
            style={{ animation: `fadeInUp .4s ${SPRING} ${i * 0.06}s both`, transition: `all .3s ${SPRING}` }}
          >
            {/* Popular badge */}
            {tmpl.popular && (
              <div className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/50 text-[10px] font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                Popular
              </div>
            )}

            {/* Thumbnail */}
            <div className="p-3 pb-0">
              <TemplateThumbnail template={tmpl} />
            </div>

            {/* Info */}
            <div className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <tmpl.icon weight="duotone" className="w-4 h-4 shrink-0" style={{ color: tmpl.accent }} />
                <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">{tmpl.name}</h3>
              </div>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-3 line-clamp-2">{tmpl.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-secondary-400 dark:text-secondary-500 uppercase tracking-wider">{tmpl.widgetCount} widgets</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleFav(tmpl.id)}
                    className="p-1.5 rounded-lg text-secondary-400 hover:text-primary-500 dark:hover:text-primary-400"
                    style={{ transition: `all .2s ${SPRING}` }}
                  >
                    {favorites.has(tmpl.id) ? (
                      <Heart weight="fill" className="w-4 h-4 text-primary-500 dark:text-primary-400" />
                    ) : (
                      <Heart weight="regular" className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => setPreviewId(tmpl.id)}
                    className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300"
                    style={{ transition: `all .2s ${SPRING}` }}
                  >
                    <Eye weight="bold" className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleUse(tmpl.name)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 active:scale-[0.98]"
                    style={{ transition: `all .25s ${SPRING}` }}
                  >
                    <Copy weight="bold" className="w-3 h-3" />
                    Use
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent dashboards */}
      <div style={{ animation: `fadeInUp .5s ${SPRING} .3s both` }}>
        <div className="flex items-center gap-2 mb-4">
          <Clock weight="duotone" className="w-4 h-4 text-secondary-400" />
          <h2 className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">Recently Created</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {RECENT_DASHBOARDS.map((dash, i) => (
            <div
              key={dash.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-secondary-900/40 border border-secondary-200/50 dark:border-secondary-700/30 hover:border-primary-300 dark:hover:border-primary-600 hover:-translate-y-0.5 active:scale-[0.98]"
              style={{ animation: `fadeInUp .3s ${SPRING} ${0.35 + i * 0.05}s both`, transition: `all .25s ${SPRING}` }}
            >
              <div className="w-9 h-9 rounded-lg bg-secondary-100 dark:bg-secondary-800 flex items-center justify-center shrink-0">
                <SquaresFour weight="duotone" className="w-4 h-4 text-secondary-500 dark:text-secondary-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{dash.name}</p>
                <p className="text-xs text-secondary-400 dark:text-secondary-500">{dash.templateName} &middot; {dash.createdAt}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview modal */}
      {previewTemplate && (
        <FullPreview template={previewTemplate} onClose={() => setPreviewId(null)} onUse={() => handleUse(previewTemplate.name)} />
      )}
    </div>
  );
}
