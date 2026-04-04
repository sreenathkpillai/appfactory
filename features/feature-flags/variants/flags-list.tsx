"use client";

import * as React from "react";
import {
  Flag,
  Plus,
  MagnifyingGlass,
  Funnel,
  ToggleLeft,
  Trash,
  Archive,
  X,
  Sliders,
  Users,
  CheckCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Environment = "production" | "staging" | "development";
type FlagType = "boolean" | "percentage" | "segment";
type FlagStatus = "active" | "inactive" | "archived";

interface FeatureFlag {
  id: string;
  name: string;
  key: string;
  description: string;
  type: FlagType;
  status: FlagStatus;
  enabled: boolean;
  environments: Environment[];
  percentage: number;
  created: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 50;

const ENV_STYLES: Record<Environment, { bg: string; text: string }> = {
  production: {
    bg: "bg-error-100 dark:bg-error-900/40",
    text: "text-error-700 dark:text-error-300",
  },
  staging: {
    bg: "bg-warning-100 dark:bg-warning-900/40",
    text: "text-warning-700 dark:text-warning-300",
  },
  development: {
    bg: "bg-success-100 dark:bg-success-900/40",
    text: "text-success-700 dark:text-success-300",
  },
};

const TYPE_ICONS: Record<FlagType, React.ElementType> = {
  boolean: ToggleLeft,
  percentage: Sliders,
  segment: Users,
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_FLAGS: FeatureFlag[] = [
  {
    id: "1",
    name: "New Checkout Flow",
    key: "new_checkout_flow",
    description: "Redesigned multi-step checkout with address validation",
    type: "percentage",
    status: "active",
    enabled: true,
    environments: ["production", "staging"],
    percentage: 35,
    created: "2026-03-12",
  },
  {
    id: "2",
    name: "Dark Mode V2",
    key: "dark_mode_v2",
    description: "Updated dark mode palette with improved contrast ratios",
    type: "boolean",
    status: "active",
    enabled: true,
    environments: ["production", "staging", "development"],
    percentage: 100,
    created: "2026-02-28",
  },
  {
    id: "3",
    name: "AI Search Suggestions",
    key: "ai_search_suggestions",
    description: "ML-powered search autocomplete and query expansion",
    type: "segment",
    status: "active",
    enabled: true,
    environments: ["staging", "development"],
    percentage: 100,
    created: "2026-03-20",
  },
  {
    id: "4",
    name: "Beta Dashboard",
    key: "beta_dashboard",
    description: "Redesigned analytics dashboard for beta testers",
    type: "percentage",
    status: "active",
    enabled: false,
    environments: ["development"],
    percentage: 10,
    created: "2026-04-01",
  },
  {
    id: "5",
    name: "Legacy API Compat",
    key: "legacy_api_compat",
    description: "Backwards compatibility layer for v1 API consumers",
    type: "boolean",
    status: "archived",
    enabled: false,
    environments: ["production"],
    percentage: 100,
    created: "2025-11-15",
  },
];

/* ------------------------------------------------------------------ */
/*  Toggle switch                                                      */
/* ------------------------------------------------------------------ */

function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent",
        "transition-colors duration-200",
        checked
          ? "bg-success-500 dark:bg-success-600"
          : "bg-secondary-300 dark:bg-secondary-600",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg",
          "transform transition-transform duration-200",
          checked ? "translate-x-5" : "translate-x-0"
        )}
        style={{ transitionTimingFunction: SPRING }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Percentage slider                                                  */
/* ------------------------------------------------------------------ */

function PercentageSlider({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="relative h-1.5 flex-1 rounded-full bg-secondary-200 dark:bg-secondary-700 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary-500 dark:bg-primary-400 transition-all duration-300"
          style={{ width: `${value}%`, transitionTimingFunction: SPRING }}
        />
      </div>
      <span className="text-xs font-medium tabular-nums text-secondary-600 dark:text-secondary-400 min-w-[32px] text-right">
        {value}%
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function FlagsList() {
  const [flags, setFlags] = React.useState(DEMO_FLAGS);
  const [search, setSearch] = React.useState("");
  const [envFilter, setEnvFilter] = React.useState<Environment | "all">("all");
  const [statusFilter, setStatusFilter] = React.useState<FlagStatus | "all">("all");
  const [showCreate, setShowCreate] = React.useState(false);
  const [newFlag, setNewFlag] = React.useState({
    name: "",
    description: "",
    type: "boolean" as FlagType,
    environments: [] as Environment[],
  });

  const filtered = flags.filter((f) => {
    if (search && !f.name.toLowerCase().includes(search.toLowerCase()) && !f.key.includes(search.toLowerCase())) return false;
    if (envFilter !== "all" && !f.environments.includes(envFilter)) return false;
    if (statusFilter !== "all" && f.status !== statusFilter) return false;
    return true;
  });

  const toggleFlag = (id: string) => {
    setFlags((prev) =>
      prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f))
    );
  };

  const archiveFlag = (id: string) => {
    setFlags((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, status: "archived" as FlagStatus, enabled: false } : f
      )
    );
  };

  const deleteFlag = (id: string) => {
    setFlags((prev) => prev.filter((f) => f.id !== id));
  };

  const generateKey = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

  const createFlag = () => {
    if (!newFlag.name.trim()) return;
    const flag: FeatureFlag = {
      id: String(Date.now()),
      name: newFlag.name,
      key: generateKey(newFlag.name),
      description: newFlag.description,
      type: newFlag.type,
      status: "active",
      enabled: false,
      environments: newFlag.environments.length ? newFlag.environments : ["development"],
      percentage: newFlag.type === "percentage" ? 0 : 100,
      created: new Date().toISOString().split("T")[0],
    };
    setFlags((prev) => [flag, ...prev]);
    setNewFlag({ name: "", description: "", type: "boolean", environments: [] });
    setShowCreate(false);
  };

  const toggleNewEnv = (env: Environment) => {
    setNewFlag((prev) => ({
      ...prev,
      environments: prev.environments.includes(env)
        ? prev.environments.filter((e) => e !== env)
        : [...prev.environments, env],
    }));
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-secondary-900 dark:text-secondary-50">
              Feature Flags
            </h1>
            <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
              {flags.filter((f) => f.status === "active").length} active flags across{" "}
              {new Set(flags.flatMap((f) => f.environments)).size} environments
            </p>
          </div>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium",
              "bg-primary-600 text-white hover:bg-primary-700",
              "dark:bg-primary-500 dark:hover:bg-primary-600",
              "shadow-sm shadow-primary-600/20 dark:shadow-primary-500/20",
              "active:scale-[0.98] transition-all duration-150"
            )}
            style={{ transitionTimingFunction: SPRING }}
          >
            <Plus weight="bold" className="h-4 w-4" />
            Create Flag
          </button>
        </div>

        {/* Create form */}
        {showCreate && (
          <div
            className={cn(
              "rounded-xl border border-secondary-200 dark:border-secondary-800",
              "bg-white dark:bg-secondary-900 p-5 space-y-4",
              "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-900/50",
              "animate-in fade-in slide-in-from-top-2 duration-200"
            )}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
                New Feature Flag
              </h3>
              <button onClick={() => setShowCreate(false)} className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Name</label>
                <input
                  type="text"
                  value={newFlag.name}
                  onChange={(e) => setNewFlag((p) => ({ ...p, name: e.target.value }))}
                  placeholder="New Checkout Flow"
                  className="w-full rounded-lg border border-secondary-200 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-800 px-3 py-2 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                />
                {newFlag.name && (
                  <p className="text-xs text-secondary-400 dark:text-secondary-500">
                    Key: <code className="font-mono text-primary-600 dark:text-primary-400">{generateKey(newFlag.name)}</code>
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Type</label>
                <div className="flex gap-2">
                  {(["boolean", "percentage", "segment"] as FlagType[]).map((t) => {
                    const Icon = TYPE_ICONS[t];
                    return (
                      <button
                        key={t}
                        onClick={() => setNewFlag((p) => ({ ...p, type: t }))}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-150",
                          newFlag.type === t
                            ? "border-primary-500 bg-primary-50 text-primary-700 dark:border-primary-400 dark:bg-primary-900/30 dark:text-primary-300"
                            : "border-secondary-200 dark:border-secondary-700 text-secondary-600 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-600"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Description</label>
              <input
                type="text"
                value={newFlag.description}
                onChange={(e) => setNewFlag((p) => ({ ...p, description: e.target.value }))}
                placeholder="Brief description of what this flag controls"
                className="w-full rounded-lg border border-secondary-200 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-800 px-3 py-2 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Environments</label>
              <div className="flex gap-2">
                {(["production", "staging", "development"] as Environment[]).map((env) => (
                  <button
                    key={env}
                    onClick={() => toggleNewEnv(env)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150",
                      newFlag.environments.includes(env)
                        ? cn(ENV_STYLES[env].bg, ENV_STYLES[env].text, "ring-1 ring-current/20")
                        : "bg-secondary-100 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400"
                    )}
                  >
                    {env.charAt(0).toUpperCase() + env.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                onClick={createFlag}
                disabled={!newFlag.name.trim()}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium",
                  "bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "active:scale-[0.98] transition-all duration-150"
                )}
              >
                <CheckCircle weight="bold" className="h-4 w-4" />
                Create
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400" />
            <input
              type="text"
              placeholder="Search flags by name or key..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 pl-9 pr-3 py-2 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Funnel className="h-4 w-4 text-secondary-400" />
            <select
              value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value as Environment | "all")}
              className="rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 px-3 py-2 text-sm text-secondary-700 dark:text-secondary-300 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
            >
              <option value="all">All Environments</option>
              <option value="production">Production</option>
              <option value="staging">Staging</option>
              <option value="development">Development</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FlagStatus | "all")}
              className="rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 px-3 py-2 text-sm text-secondary-700 dark:text-secondary-300 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Flag list */}
        <div className="space-y-3">
          {filtered.map((flag, i) => {
            const TypeIcon = TYPE_ICONS[flag.type];
            return (
              <div
                key={flag.id}
                className={cn(
                  "group rounded-xl border bg-white dark:bg-secondary-900",
                  flag.status === "archived"
                    ? "border-secondary-200/60 dark:border-secondary-800/60 opacity-60"
                    : "border-secondary-200 dark:border-secondary-800",
                  "shadow-sm shadow-secondary-200/30 dark:shadow-secondary-900/30",
                  "hover:shadow-md hover:shadow-secondary-200/40 dark:hover:shadow-secondary-900/40",
                  "transition-all duration-200"
                )}
                style={{
                  transitionTimingFunction: SPRING,
                  animationDelay: `${i * STAGGER_MS}ms`,
                  animationFillMode: "backwards",
                }}
              >
                <div className="flex items-center gap-4 p-4">
                  {/* Toggle */}
                  <Toggle
                    checked={flag.enabled}
                    onChange={() => toggleFlag(flag.id)}
                    disabled={flag.status === "archived"}
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50 truncate">
                        {flag.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 rounded-md bg-secondary-100 dark:bg-secondary-800 px-1.5 py-0.5 text-xs text-secondary-500 dark:text-secondary-400">
                        <TypeIcon className="h-3 w-3" />
                        {flag.type}
                      </span>
                    </div>
                    <code className="mt-0.5 block text-xs font-mono text-secondary-500 dark:text-secondary-400 truncate">
                      {flag.key}
                    </code>
                    <p className="mt-1 text-xs text-secondary-400 dark:text-secondary-500 line-clamp-1">
                      {flag.description}
                    </p>
                  </div>

                  {/* Percentage slider for rollout flags */}
                  {flag.type === "percentage" && (
                    <PercentageSlider value={flag.percentage} />
                  )}

                  {/* Environment badges */}
                  <div className="hidden sm:flex items-center gap-1.5">
                    {flag.environments.map((env) => (
                      <span
                        key={env}
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
                          ENV_STYLES[env].bg,
                          ENV_STYLES[env].text
                        )}
                      >
                        {env.slice(0, 4)}
                      </span>
                    ))}
                  </div>

                  {/* Date */}
                  <span className="hidden lg:block text-xs text-secondary-400 dark:text-secondary-500 tabular-nums whitespace-nowrap">
                    {flag.created}
                  </span>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <button
                      onClick={() => archiveFlag(flag.id)}
                      className="rounded-lg p-1.5 text-secondary-400 hover:text-warning-600 hover:bg-warning-50 dark:hover:text-warning-400 dark:hover:bg-warning-900/30 transition-colors duration-150"
                      title="Archive"
                    >
                      <Archive className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteFlag(flag.id)}
                      className="rounded-lg p-1.5 text-secondary-400 hover:text-error-600 hover:bg-error-50 dark:hover:text-error-400 dark:hover:bg-error-900/30 transition-colors duration-150"
                      title="Delete"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Flag className="h-10 w-10 text-secondary-300 dark:text-secondary-600 mb-3" />
              <p className="text-sm font-medium text-secondary-500 dark:text-secondary-400">
                No flags found
              </p>
              <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1">
                Try adjusting your filters or create a new flag
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
