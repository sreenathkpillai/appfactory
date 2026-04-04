"use client";

import * as React from "react";
import {
  MagnifyingGlass,
  Plus,
  PencilSimple,
  TrashSimple,
  FloppyDisk,
  ArrowLeft,
  DotsThree,
  Clock,
  Tag,
} from "@phosphor-icons/react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface CrudPageProps {
  modelName?: string;
  modelNamePlural?: string;
}

interface Item {
  id: number;
  title: string;
  subtitle: string;
  status: "Active" | "Pending" | "Inactive";
  category: string;
  description: string;
  created: string;
  updated: string;
  meta: { label: string; value: string }[];
  related: { name: string; type: string }[];
}

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideInRight{0%{opacity:0;transform:translateX(20px)}100%{opacity:1;transform:translateX(0)}}
@keyframes slideInLeft{0%{opacity:0;transform:translateX(-20px)}100%{opacity:1;transform:translateX(0)}}
@keyframes slideOverIn{0%{transform:translateX(100%)}100%{transform:translateX(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes accentPulse{0%,100%{opacity:1}50%{opacity:0.6}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const ITEMS: Item[] = [
  {
    id: 1, title: "Quarterly Revenue Report", subtitle: "Finance Department", status: "Active", category: "Reports",
    description: "Comprehensive analysis of Q1 revenue streams across all business units. Includes projections for Q2 based on current pipeline and historical growth patterns.",
    created: "Mar 12, 2026", updated: "2 hours ago",
    meta: [{ label: "Priority", value: "High" }, { label: "Owner", value: "Aria Chen" }, { label: "Due", value: "Apr 15" }],
    related: [{ name: "Budget Forecast 2026", type: "Document" }, { name: "Sales Pipeline Q1", type: "Report" }],
  },
  {
    id: 2, title: "Product Launch — Vertex", subtitle: "Marketing Team", status: "Pending", category: "Projects",
    description: "Coordinating the global launch of Vertex platform. Includes press kit preparation, partner outreach, and beta feedback integration.",
    created: "Feb 28, 2026", updated: "5 hours ago",
    meta: [{ label: "Priority", value: "Critical" }, { label: "Owner", value: "Tomás Herrera" }, { label: "Due", value: "Apr 8" }],
    related: [{ name: "Vertex Beta Feedback", type: "Survey" }, { name: "Press Kit v3", type: "Document" }],
  },
  {
    id: 3, title: "Infrastructure Migration", subtitle: "Engineering", status: "Active", category: "Tasks",
    description: "Migration from legacy infrastructure to cloud-native architecture. Phase 2 covers database migration and API gateway reconfiguration.",
    created: "Jan 15, 2026", updated: "1 day ago",
    meta: [{ label: "Priority", value: "High" }, { label: "Owner", value: "Ravi Patel" }, { label: "Sprint", value: "S24" }],
    related: [{ name: "Architecture Decision Record", type: "Document" }, { name: "Load Test Results", type: "Report" }],
  },
  {
    id: 4, title: "Annual Design Review", subtitle: "Creative Studio", status: "Inactive", category: "Reviews",
    description: "Review of design system components, brand consistency audit, and accessibility compliance check across all customer-facing products.",
    created: "Dec 4, 2025", updated: "3 days ago",
    meta: [{ label: "Priority", value: "Medium" }, { label: "Owner", value: "Lena Johansson" }, { label: "Status", value: "Closed" }],
    related: [{ name: "Brand Guidelines v4", type: "Document" }],
  },
  {
    id: 5, title: "Customer Onboarding Flow", subtitle: "Product Team", status: "Active", category: "Projects",
    description: "Redesigning the self-serve onboarding experience. Focus on reducing time-to-value from 14 days to under 3 days for mid-market accounts.",
    created: "Mar 1, 2026", updated: "6 hours ago",
    meta: [{ label: "Priority", value: "High" }, { label: "Owner", value: "Camille Dubois" }, { label: "Due", value: "Apr 20" }],
    related: [{ name: "User Research Findings", type: "Report" }, { name: "Competitor Analysis", type: "Document" }],
  },
];

const STATUS_DOT: Record<string, string> = {
  Active: "bg-accent-500",
  Pending: "bg-secondary-500",
  Inactive: "bg-primary-400 dark:bg-primary-600",
};

const STATUS_BADGE: Record<string, string> = {
  Active: "bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300",
  Pending: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300",
  Inactive: "bg-primary-100 text-primary-500 dark:bg-primary-800 dark:text-primary-400",
};

const PRIORITY_COLORS: Record<string, string> = {
  Critical: "text-error-600 dark:text-error-400",
  High: "text-secondary-600 dark:text-secondary-400",
  Medium: "text-accent-600 dark:text-accent-400",
  Low: "text-primary-500 dark:text-primary-400",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function CrudSplitPanel({
  modelName = "{{MODEL_NAME}}",
  modelNamePlural = "{{MODEL_NAME_PLURAL}}",
}: CrudPageProps) {
  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [editing, setEditing] = React.useState(false);
  const [mobileDetailOpen, setMobileDetailOpen] = React.useState(false);

  const filtered = ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(search.toLowerCase())
  );

  const activeItem = ITEMS.find((i) => i.id === selectedId) ?? null;

  function selectItem(id: number) {
    setSelectedId(id);
    setEditing(false);
    setMobileDetailOpen(true);
  }

  function closeDetail() {
    setMobileDetailOpen(false);
    setTimeout(() => setSelectedId(null), 300);
  }

  return (
    <div
      data-testid="crud-page"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 flex flex-col"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Atmospheric mesh */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[20%] w-[500px] h-[500px] rounded-full bg-accent-500/[0.03] dark:bg-accent-400/[0.02] blur-3xl" />
        <div className="absolute bottom-[-10%] left-[10%] w-[400px] h-[400px] rounded-full bg-tertiary-500/[0.04] dark:bg-tertiary-400/[0.02] blur-3xl" />
      </div>

      {/* Header */}
      <div className="px-4 sm:px-6 lg:px-8 py-6 border-b border-primary-200/60 dark:border-primary-800/60 bg-white/40 dark:bg-primary-950/60 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl flex items-end justify-between" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">{modelNamePlural}</h1>
            <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">{filtered.length} {modelNamePlural.toLowerCase()} total</p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-tertiary-500 hover:bg-tertiary-600 text-white px-4 py-2.5 text-sm font-medium shadow-sm hover:shadow-md transition-all duration-300"
            style={{ transitionTimingFunction: SPRING }}
            aria-label={`Add new ${modelName}`}
          >
            <Plus weight="bold" className="w-4 h-4" />
            <span className="hidden sm:inline">Add {modelName}</span>
          </button>
        </div>
      </div>

      {/* Split layout */}
      <div className="flex-1 flex overflow-hidden mx-auto max-w-7xl w-full">
        {/* Left panel — list */}
        <div
          className={`w-full lg:w-[40%] border-r border-primary-200/60 dark:border-primary-800/60 flex flex-col bg-white/30 dark:bg-primary-950/30 ${mobileDetailOpen ? "hidden lg:flex" : "flex"}`}
          style={{ animation: `slideInLeft 0.5s ${SPRING} 80ms both` }}
        >
          {/* Search */}
          <div className="p-4 border-b border-primary-200/40 dark:border-primary-800/40">
            <div className="relative">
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
          </div>

          {/* Item list */}
          <div className="flex-1 overflow-y-auto" role="listbox" aria-label={`${modelNamePlural} list`}>
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <svg width="80" height="70" viewBox="0 0 80 70" fill="none" className="mb-4 opacity-50">
                  <rect x="8" y="10" width="64" height="50" rx="6" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" strokeDasharray="5 3" />
                  <line x1="20" y1="28" x2="60" y2="28" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" strokeLinecap="round" />
                  <line x1="20" y1="38" x2="50" y2="38" className="stroke-primary-250 dark:stroke-primary-650" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
                  <line x1="20" y1="48" x2="55" y2="48" className="stroke-primary-250 dark:stroke-primary-650" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
                </svg>
                <p className="text-sm font-medium text-primary-600 dark:text-primary-300">No results found</p>
                <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">Try a different search term</p>
              </div>
            ) : (
              filtered.map((item, i) => {
                const isActive = selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    role="option"
                    aria-selected={isActive}
                    onClick={() => selectItem(item.id)}
                    className={`w-full text-left px-4 py-3.5 border-b border-primary-100/60 dark:border-primary-800/40 transition-all duration-200 relative ${
                      isActive
                        ? "bg-accent-50/60 dark:bg-accent-900/15"
                        : "hover:bg-primary-50/60 dark:hover:bg-primary-800/20"
                    }`}
                    style={{ animation: `fadeInUp 0.35s ${SPRING} ${100 + i * 40}ms both` }}
                    data-testid="crud-list-item"
                  >
                    {/* Active accent bar */}
                    {isActive && (
                      <div className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-accent-500 dark:bg-accent-400" />
                    )}

                    <div className="flex items-start gap-3">
                      {/* Status dot */}
                      <div className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${STATUS_DOT[item.status]}`} />

                      <div className="flex-1 min-w-0">
                        <h3 className={`text-sm font-medium truncate transition-colors duration-200 ${
                          isActive ? "text-accent-700 dark:text-accent-300" : "text-primary-800 dark:text-primary-100"
                        }`}>
                          {item.title}
                        </h3>
                        <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5 truncate">{item.subtitle}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium ${STATUS_BADGE[item.status]}`}>
                            {item.status}
                          </span>
                          <span className="text-[10px] text-primary-400 dark:text-primary-500">{item.updated}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right panel — detail */}
        <div
          className={`flex-1 flex flex-col overflow-hidden ${
            mobileDetailOpen
              ? "fixed inset-0 z-30 lg:relative lg:z-auto bg-primary-50 dark:bg-primary-950"
              : "hidden lg:flex"
          }`}
          style={mobileDetailOpen ? { animation: `slideOverIn 0.4s ${SPRING} both` } : undefined}
          data-testid="crud-detail-panel"
        >
          {activeItem ? (
            <>
              {/* Detail header */}
              <div
                className="px-6 py-4 border-b border-primary-200/60 dark:border-primary-800/60 bg-white/40 dark:bg-primary-900/30 backdrop-blur-sm"
                style={{ animation: `slideInRight 0.4s ${SPRING} both` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={closeDetail}
                      className="lg:hidden p-1.5 rounded-md text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors"
                      aria-label="Back to list"
                    >
                      <ArrowLeft weight="bold" className="w-5 h-5" />
                    </button>
                    <div>
                      <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-50">{activeItem.title}</h2>
                      <p className="text-sm text-primary-500 dark:text-primary-400">{activeItem.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditing(!editing)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                        editing
                          ? "bg-accent-500 text-white shadow-sm"
                          : "border border-primary-200 dark:border-primary-700 text-primary-600 dark:text-primary-300 hover:border-accent-300 dark:hover:border-accent-700"
                      }`}
                    >
                      {editing ? <><FloppyDisk weight="bold" className="w-4 h-4" /> Save</> : <><PencilSimple weight="bold" className="w-4 h-4" /> Edit</>}
                    </button>
                    <button className="p-2 rounded-lg border border-primary-200 dark:border-primary-700 text-error-500 hover:bg-error-50 dark:hover:bg-error-900/20 hover:border-error-300 dark:hover:border-error-700 transition-all duration-200" aria-label="Delete record">
                      <TrashSimple weight="bold" className="w-4 h-4" />
                    </button>
                    <button className="p-2 rounded-lg border border-primary-200 dark:border-primary-700 text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 transition-all duration-200" aria-label="More options">
                      <DotsThree weight="bold" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Detail body */}
              <div className="flex-1 overflow-y-auto px-6 py-6" style={{ animation: `slideInRight 0.5s ${SPRING} 80ms both` }}>
                {/* Status + meta */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[activeItem.status]}`}>
                    {activeItem.status}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-primary-500 dark:text-primary-400">
                    <Tag weight="bold" className="w-3.5 h-3.5" /> {activeItem.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-primary-500 dark:text-primary-400">
                    <Clock weight="bold" className="w-3.5 h-3.5" /> Updated {activeItem.updated}
                  </span>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-2">Description</label>
                  {editing ? (
                    <textarea
                      defaultValue={activeItem.description}
                      rows={4}
                      className="w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-white/70 dark:bg-primary-900/60 backdrop-blur-sm px-4 py-3 text-sm text-primary-800 dark:text-primary-100 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition-all duration-200 resize-none"
                    />
                  ) : (
                    <p className="text-sm text-primary-700 dark:text-primary-200 leading-relaxed">{activeItem.description}</p>
                  )}
                </div>

                {/* Meta grid */}
                <div className="mb-6">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-3">Details</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {activeItem.meta.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-lg border border-primary-200/60 dark:border-primary-800/60 bg-white/50 dark:bg-primary-900/30 px-3 py-2.5"
                      >
                        <span className="text-[10px] font-medium uppercase tracking-wider text-primary-400 dark:text-primary-500">{m.label}</span>
                        {editing ? (
                          <input
                            defaultValue={m.value}
                            className="block w-full mt-1 text-sm font-medium text-primary-800 dark:text-primary-100 bg-transparent border-b border-primary-200 dark:border-primary-700 focus:outline-none focus:border-accent-500 pb-0.5 transition-colors duration-200"
                          />
                        ) : (
                          <p className={`mt-1 text-sm font-medium ${
                            m.label === "Priority" ? (PRIORITY_COLORS[m.value] ?? "text-primary-700 dark:text-primary-200") : "text-primary-700 dark:text-primary-200"
                          }`}>
                            {m.value}
                          </p>
                        )}
                      </div>
                    ))}
                    <div className="rounded-lg border border-primary-200/60 dark:border-primary-800/60 bg-white/50 dark:bg-primary-900/30 px-3 py-2.5">
                      <span className="text-[10px] font-medium uppercase tracking-wider text-primary-400 dark:text-primary-500">Created</span>
                      <p className="mt-1 text-sm font-medium text-primary-700 dark:text-primary-200">{activeItem.created}</p>
                    </div>
                  </div>
                </div>

                {/* Related items */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-3">Related Items</label>
                  <div className="space-y-2">
                    {activeItem.related.map((rel, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-lg border border-primary-200/60 dark:border-primary-800/60 bg-white/50 dark:bg-primary-900/30 px-4 py-3 hover:border-accent-300 dark:hover:border-accent-700 transition-all duration-200 cursor-pointer group"
                      >
                        <div>
                          <p className="text-sm font-medium text-primary-700 dark:text-primary-200 group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors duration-200">{rel.name}</p>
                          <span className="text-xs text-primary-400 dark:text-primary-500">{rel.type}</span>
                        </div>
                        <ArrowLeft weight="bold" className="w-4 h-4 text-primary-300 dark:text-primary-600 rotate-180 group-hover:translate-x-1 transition-transform duration-200" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Empty detail state */
            <div className="flex-1 flex flex-col items-center justify-center px-4" style={{ animation: `fadeInUp 0.5s ${SPRING} 200ms both` }}>
              <svg width="100" height="80" viewBox="0 0 100 80" fill="none" className="mb-5 opacity-40">
                <rect x="4" y="5" width="38" height="70" rx="5" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" />
                <rect x="52" y="5" width="44" height="70" rx="5" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" strokeDasharray="5 4" />
                <path d="M67 35h16M75 27v16" className="stroke-primary-300 dark:stroke-primary-600" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <p className="text-base font-medium text-primary-600 dark:text-primary-300">Select a {modelName.toLowerCase()}</p>
              <p className="text-sm text-primary-400 dark:text-primary-500 mt-1">Choose an item from the list to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
