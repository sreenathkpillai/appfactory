"use client";

import * as React from "react";
import {
  Plug,
  MagnifyingGlass,
  Check,
  Star,
  ChatCircle,
  Code,
  CloudArrowUp,
  PaintBrush,
  Lightning,
  GearSix,
  ArrowSquareOut,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Category = "all" | "communication" | "developer" | "storage" | "design" | "automation";

interface Integration {
  id: string;
  name: string;
  description: string;
  category: Category;
  initial: string;
  color: string;
  connected: boolean;
  featured: boolean;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:translateY(0)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes glowPulse{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 12px 2px var(--glow-color,rgba(99,102,241,.15))}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const CATEGORIES: { key: Category; label: string; icon: React.ElementType }[] = [
  { key: "all", label: "All", icon: Plug },
  { key: "communication", label: "Communication", icon: ChatCircle },
  { key: "developer", label: "Developer", icon: Code },
  { key: "storage", label: "Storage", icon: CloudArrowUp },
  { key: "design", label: "Design", icon: PaintBrush },
  { key: "automation", label: "Automation", icon: Lightning },
];

const INTEGRATIONS: Integration[] = [
  { id: "slack", name: "Slack", description: "Send notifications and sync messages with channels in real time.", category: "communication", initial: "S", color: "bg-[#4A154B]", connected: true, featured: true },
  { id: "github", name: "GitHub", description: "Sync repositories, pull requests, and issue tracking automatically.", category: "developer", initial: "G", color: "bg-[#24292F]", connected: true, featured: false },
  { id: "stripe", name: "Stripe", description: "Process payments, manage subscriptions, and track revenue metrics.", category: "automation", initial: "S", color: "bg-[#635BFF]", connected: false, featured: true },
  { id: "zapier", name: "Zapier", description: "Automate workflows between your favorite apps with triggers and actions.", category: "automation", initial: "Z", color: "bg-[#FF4F00]", connected: false, featured: false },
  { id: "gdrive", name: "Google Drive", description: "Access, share, and sync files and folders from your Drive account.", category: "storage", initial: "D", color: "bg-[#0F9D58]", connected: true, featured: false },
  { id: "notion", name: "Notion", description: "Sync pages, databases, and notes for seamless knowledge management.", category: "storage", initial: "N", color: "bg-secondary-900 dark:bg-secondary-200", connected: false, featured: false },
  { id: "linear", name: "Linear", description: "Track issues, sprints, and project cycles with bidirectional sync.", category: "developer", initial: "L", color: "bg-[#5E6AD2]", connected: false, featured: true },
  { id: "figma", name: "Figma", description: "Import design tokens, components, and assets from your Figma files.", category: "design", initial: "F", color: "bg-[#A259FF]", connected: false, featured: false },
  { id: "discord", name: "Discord", description: "Connect servers and channels for community notifications and alerts.", category: "communication", initial: "D", color: "bg-[#5865F2]", connected: false, featured: false },
  { id: "vercel", name: "Vercel", description: "Monitor deployments, preview builds, and manage environment variables.", category: "developer", initial: "V", color: "bg-secondary-900 dark:bg-secondary-200", connected: true, featured: false },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function IntegrationLogo({ initial, color }: { initial: string; color: string }) {
  return (
    <span
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white dark:text-white select-none",
        color,
        color.includes("secondary-900") && "dark:text-secondary-900"
      )}
    >
      {initial}
    </span>
  );
}

function CategoryTab({
  cat,
  active,
  onClick,
}: {
  cat: (typeof CATEGORIES)[number];
  active: boolean;
  onClick: () => void;
}) {
  const Icon = cat.icon;
  return (
    <button
      onClick={onClick}
      role="tab"
      aria-selected={active}
      className={cn(
        "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-300",
        active
          ? "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 shadow-sm"
          : "text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-secondary-800/50"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      <Icon size={16} weight={active ? "fill" : "regular"} />
      {cat.label}
    </button>
  );
}

function IntegrationCard({ integration, index }: { integration: Integration; index: number }) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group relative flex flex-col gap-3 rounded-2xl border p-5 transition-all duration-300",
        "bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm",
        "border-secondary-200 dark:border-secondary-800",
        hovered && "border-primary-300 dark:border-primary-700 shadow-lg shadow-primary-500/5 dark:shadow-primary-400/5 -translate-y-0.5"
      )}
      style={{
        animation: `fadeInUp 0.4s ${SPRING} ${index * 0.06}s both`,
        transitionTimingFunction: SPRING,
      }}
      aria-label={`${integration.name} integration`}
    >
      {/* Featured badge */}
      {integration.featured && (
        <span className="absolute -top-2 right-3 flex items-center gap-1 rounded-full bg-tertiary-100 dark:bg-tertiary-900/60 px-2.5 py-0.5 text-xs font-semibold text-tertiary-700 dark:text-tertiary-300 border border-tertiary-200 dark:border-tertiary-800">
          <Star size={12} weight="fill" />
          Popular
        </span>
      )}

      <div className="flex items-start gap-3">
        <IntegrationLogo initial={integration.initial} color={integration.color} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 truncate">
              {integration.name}
            </h3>
            {integration.connected && (
              <span className="flex items-center gap-0.5 rounded-full bg-green-100 dark:bg-green-900/40 px-2 py-0.5 text-[11px] font-medium text-green-700 dark:text-green-300">
                <Check size={10} weight="bold" />
                Connected
              </span>
            )}
          </div>
          <span className="mt-0.5 inline-block rounded-full bg-secondary-100 dark:bg-secondary-800 px-2 py-0.5 text-[11px] font-medium text-secondary-500 dark:text-secondary-400 capitalize">
            {integration.category}
          </span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-secondary-600 dark:text-secondary-400">
        {integration.description}
      </p>

      <div className="mt-auto pt-1">
        {integration.connected ? (
          <button
            className={cn(
              "flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
              "bg-secondary-100 dark:bg-secondary-800 text-secondary-700 dark:text-secondary-300",
              "hover:bg-secondary-200 dark:hover:bg-secondary-700 active:scale-[0.98]"
            )}
            aria-label={`Configure ${integration.name}`}
          >
            <GearSix size={15} />
            Configure
          </button>
        ) : (
          <button
            className={cn(
              "flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
              "bg-tertiary-50 dark:bg-tertiary-900/30 text-tertiary-700 dark:text-tertiary-300 border border-tertiary-200 dark:border-tertiary-800",
              "hover:bg-tertiary-100 dark:hover:bg-tertiary-900/50 hover:border-tertiary-300 dark:hover:border-tertiary-700 active:scale-[0.98]"
            )}
            aria-label={`Install ${integration.name}`}
          >
            <ArrowSquareOut size={15} />
            Install
          </button>
        )}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function IntegrationsMarketplace() {
  const [activeCategory, setActiveCategory] = React.useState<Category>("all");
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    return INTEGRATIONS.filter((i) => {
      const matchCat = activeCategory === "all" || i.category === activeCategory;
      const matchSearch =
        !search ||
        i.name.toLowerCase().includes(search.toLowerCase()) ||
        i.description.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [activeCategory, search]);

  const connectedCount = INTEGRATIONS.filter((i) => i.connected).length;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: KF }} />
      <div
        className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6"
        data-testid="integrations-page"
      >
        {/* Header */}
        <div className="mb-8" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/40">
              <Plug size={20} weight="duotone" className="text-primary-600 dark:text-primary-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-secondary-900 dark:text-secondary-50">
              Integrations
            </h1>
          </div>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 ml-12">
            {connectedCount} connected &middot; {INTEGRATIONS.length} available
          </p>
        </div>

        {/* Search */}
        <div
          className="relative mb-5"
          style={{ animation: `fadeInUp 0.4s ${SPRING} 0.05s both` }}
        >
          <MagnifyingGlass
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400 dark:text-secondary-500"
          />
          <input
            type="text"
            placeholder="Search integrations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              "w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm transition-all duration-200",
              "bg-white dark:bg-secondary-900/60 backdrop-blur-sm",
              "border-secondary-200 dark:border-secondary-800",
              "text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 dark:placeholder:text-secondary-600",
              "focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:focus:ring-primary-400/30 focus:border-primary-400 dark:focus:border-primary-600"
            )}
            aria-label="Search integrations"
          />
        </div>

        {/* Category tabs */}
        <div
          className="mb-6 flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter by category"
          style={{ animation: `fadeInUp 0.4s ${SPRING} 0.1s both` }}
        >
          {CATEGORIES.map((cat) => (
            <CategoryTab
              key={cat.key}
              cat={cat}
              active={activeCategory === cat.key}
              onClick={() => setActiveCategory(cat.key)}
            />
          ))}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <MagnifyingGlass size={40} className="text-secondary-300 dark:text-secondary-600 mb-3" />
            <p className="text-sm font-medium text-secondary-500 dark:text-secondary-400">
              No integrations found
            </p>
            <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1">
              Try adjusting your search or filter
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((integration, idx) => (
              <IntegrationCard key={integration.id} integration={integration} index={idx} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default IntegrationsMarketplace;
