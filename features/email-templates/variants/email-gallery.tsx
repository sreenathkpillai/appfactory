"use client";

import * as React from "react";
import {
  EnvelopeSimple,
  MagnifyingGlass,
  Funnel,
  Eye,
  PaperPlaneRight,
  ShieldCheck,
  Receipt,
  Newspaper,
  RocketLaunch,
  Bell,
  UserPlus,
  Gear,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface EmailGalleryProps {
  appName?: string;
}

type Category = "All" | "Transactional" | "Marketing" | "System";

interface EmailTemplate {
  id: string;
  name: string;
  category: Exclude<Category, "All">;
  lastEdited: string;
  sends: number;
  openRate: number;
  icon: React.ComponentType<{ weight?: string; className?: string }>;
  previewColors: [string, string];
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const CATEGORIES: Category[] = ["All", "Transactional", "Marketing", "System"];

const TEMPLATES: EmailTemplate[] = [
  {
    id: "welcome",
    name: "Welcome Email",
    category: "Transactional",
    lastEdited: "2 hours ago",
    sends: 14280,
    openRate: 72.4,
    icon: UserPlus,
    previewColors: ["var(--color-primary-200)", "var(--color-primary-100)"],
  },
  {
    id: "password-reset",
    name: "Password Reset",
    category: "Transactional",
    lastEdited: "1 day ago",
    sends: 8430,
    openRate: 89.1,
    icon: ShieldCheck,
    previewColors: ["var(--color-secondary-200)", "var(--color-secondary-100)"],
  },
  {
    id: "invoice",
    name: "Invoice Receipt",
    category: "Transactional",
    lastEdited: "3 days ago",
    sends: 22150,
    openRate: 65.8,
    icon: Receipt,
    previewColors: ["var(--color-tertiary-200)", "var(--color-tertiary-100)"],
  },
  {
    id: "newsletter",
    name: "Weekly Newsletter",
    category: "Marketing",
    lastEdited: "5 hours ago",
    sends: 45600,
    openRate: 34.2,
    icon: Newspaper,
    previewColors: ["var(--color-primary-300)", "var(--color-primary-150)"],
  },
  {
    id: "onboarding-series",
    name: "Onboarding Series",
    category: "Marketing",
    lastEdited: "2 days ago",
    sends: 9870,
    openRate: 58.6,
    icon: RocketLaunch,
    previewColors: ["var(--color-secondary-300)", "var(--color-secondary-150)"],
  },
  {
    id: "alert-notification",
    name: "Alert Notification",
    category: "System",
    lastEdited: "12 hours ago",
    sends: 31400,
    openRate: 91.3,
    icon: Bell,
    previewColors: ["var(--color-tertiary-300)", "var(--color-tertiary-150)"],
  },
  {
    id: "feature-announcement",
    name: "Feature Announcement",
    category: "Marketing",
    lastEdited: "4 days ago",
    sends: 18200,
    openRate: 41.7,
    icon: RocketLaunch,
    previewColors: ["var(--color-primary-200)", "var(--color-secondary-100)"],
  },
  {
    id: "system-maintenance",
    name: "System Maintenance",
    category: "System",
    lastEdited: "1 week ago",
    sends: 5640,
    openRate: 78.9,
    icon: Gear,
    previewColors: ["var(--color-secondary-200)", "var(--color-tertiary-100)"],
  },
];

/* ------------------------------------------------------------------ */
/*  Mini preview                                                       */
/* ------------------------------------------------------------------ */

function TemplatePreview({
  colors,
}: {
  colors: [string, string];
}) {
  return (
    <div
      className="w-full h-32 rounded-lg overflow-hidden relative"
      style={{ backgroundColor: colors[1] }}
      aria-hidden="true"
    >
      {/* Header bar */}
      <div
        className="h-6 w-full"
        style={{ backgroundColor: colors[0], opacity: 0.8 }}
      />
      {/* Content lines */}
      <div className="px-3 pt-3 space-y-2">
        <div
          className="h-2 rounded-full w-3/4"
          style={{ backgroundColor: colors[0], opacity: 0.5 }}
        />
        <div
          className="h-2 rounded-full w-full"
          style={{ backgroundColor: colors[0], opacity: 0.3 }}
        />
        <div
          className="h-2 rounded-full w-5/6"
          style={{ backgroundColor: colors[0], opacity: 0.3 }}
        />
        <div
          className="h-2 rounded-full w-1/2"
          style={{ backgroundColor: colors[0], opacity: 0.3 }}
        />
      </div>
      {/* CTA button */}
      <div className="absolute bottom-3 left-3">
        <div
          className="h-4 w-16 rounded"
          style={{ backgroundColor: colors[0], opacity: 0.6 }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function EmailGallery({ appName = "Email Templates" }: EmailGalleryProps) {
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState<Category>("All");
  const [selected, setSelected] = React.useState<string | null>(null);

  const filtered = TEMPLATES.filter((t) => {
    const matchesCategory = category === "All" || t.category === category;
    const matchesSearch =
      !search || t.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div
      data-testid="email-gallery-page"
      className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50/30 to-primary-100 dark:from-primary-950 dark:via-secondary-950/20 dark:to-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-6xl mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50 flex items-center gap-2">
          <EnvelopeSimple weight="duotone" className="w-6 h-6 text-accent-500" />
          {appName}
        </h1>
        <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
          Choose a template to customize or send to your audience.
        </p>
      </div>

      {/* Search & Filters */}
      <div
        className="mx-auto max-w-6xl mb-6 flex flex-col sm:flex-row sm:items-center gap-3"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 80ms both` }}
      >
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <MagnifyingGlass
            weight="bold"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400 dark:text-primary-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            aria-label="Search email templates"
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 focus:outline-none focus:ring-2 focus:ring-accent-500/40 transition-shadow duration-200"
          />
        </div>

        {/* Category filter */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-primary-100/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60">
          <Funnel
            weight="duotone"
            className="w-4 h-4 text-primary-400 dark:text-primary-500 ml-2"
          />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                category === cat
                  ? "bg-white dark:bg-primary-800 text-primary-900 dark:text-primary-50 shadow-sm"
                  : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-200"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Template Grid */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((template, i) => {
          const Icon = template.icon;
          const isSelected = selected === template.id;

          return (
            <div
              key={template.id}
              role="button"
              tabIndex={0}
              aria-label={`Select ${template.name} template`}
              aria-pressed={isSelected}
              onClick={() => setSelected(isSelected ? null : template.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(isSelected ? null : template.id);
                }
              }}
              className={cn(
                "group relative rounded-xl overflow-hidden bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border-2 transition-all duration-300 cursor-pointer",
                "hover:-translate-y-1 hover:shadow-lg hover:shadow-primary-900/5 dark:hover:shadow-primary-950/20",
                "active:scale-[0.98]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
                isSelected
                  ? "border-accent-500 dark:border-accent-400 shadow-md shadow-accent-500/10"
                  : "border-primary-200/60 dark:border-primary-800/60"
              )}
              style={{
                animation: `scaleIn 0.4s ${SPRING} ${100 + i * 60}ms both`,
              }}
            >
              {/* Preview */}
              <div className="p-3 pb-0">
                <TemplatePreview colors={template.previewColors} />
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-primary-100 dark:bg-primary-800/60 flex items-center justify-center flex-shrink-0">
                      <Icon
                        weight="duotone"
                        className="w-3.5 h-3.5 text-primary-600 dark:text-primary-300"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-primary-900 dark:text-primary-50 truncate">
                        {template.name}
                      </h3>
                      <span className="text-[11px] text-primary-400 dark:text-primary-500">
                        {template.category}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-3 text-[11px] text-primary-500 dark:text-primary-400 mb-3">
                  <span className="tabular-nums">
                    {template.sends.toLocaleString()} sent
                  </span>
                  <span className="w-px h-3 bg-primary-200 dark:bg-primary-700" />
                  <span className="tabular-nums">{template.openRate}% opened</span>
                </div>

                <div className="text-[11px] text-primary-400 dark:text-primary-500 mb-3">
                  Edited {template.lastEdited}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    aria-label={`Use ${template.name} template`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-500 hover:bg-accent-600 active:scale-[0.98] text-white text-xs font-medium transition-all duration-200"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <PaperPlaneRight weight="bold" className="w-3 h-3" />
                    Use
                  </button>
                  <button
                    aria-label={`Preview ${template.name} template`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-100 dark:bg-primary-800/60 hover:bg-primary-200 dark:hover:bg-primary-700/60 active:scale-[0.98] text-primary-700 dark:text-primary-300 text-xs font-medium transition-all duration-200"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Eye weight="bold" className="w-3 h-3" />
                    Preview
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div
          className="mx-auto max-w-6xl py-16 text-center"
          style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}
        >
          <EnvelopeSimple
            weight="duotone"
            className="w-12 h-12 mx-auto mb-3 text-primary-300 dark:text-primary-600"
          />
          <p className="text-sm text-primary-500 dark:text-primary-400">
            No templates match your search.
          </p>
        </div>
      )}
    </div>
  );
}
