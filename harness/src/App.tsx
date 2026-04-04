import { useState, useEffect, type ComponentType, type ReactNode } from "react";

// --- Auth Login Variants ---
import EmailPasswordLogin from "@features/auth-login/variants/email-password-basic";
import SocialOAuthLogin from "@features/auth-login/variants/social-oauth";
import HybridLogin from "@features/auth-login/variants/hybrid";

// --- Auth Login Skins ---
import GlassmorphismSkin from "@features/auth-login/skins/glassmorphism";
import MinimalCenteredSkin from "@features/auth-login/skins/minimal-centered";
import SplitScreenSkin from "@features/auth-login/skins/split-screen";

// --- Dashboard Variants ---
import DashboardStatsGrid from "@features/dashboard/variants/stats-grid";
import StatsWithChartDashboard from "@features/dashboard/variants/stats-with-chart";
import ActivityFeedDashboard from "@features/dashboard/variants/activity-feed";

// --- Landing Page Variants ---
import LandingHeroCentered from "@features/landing-page/variants/hero-centered";
import HeroSplitLanding from "@features/landing-page/variants/hero-split";
import HeroVideoLanding from "@features/landing-page/variants/hero-video";

// --- Design System Variants ---
import { ButtonGradient } from "@features/design-system/variants/button-gradient";
import { ButtonOutline } from "@features/design-system/variants/button-outline";
import { ButtonMinimal } from "@features/design-system/variants/button-minimal";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@features/design-system/variants/card-glass";
import {
  Card as CardSolid,
  CardHeader as CardSolidHeader,
  CardTitle as CardSolidTitle,
  CardContent as CardSolidContent,
} from "@features/design-system/variants/card-solid";
import { InputStandard } from "@features/design-system/variants/input-standard";
import { InputFloating } from "@features/design-system/variants/input-floating";
import { BadgePill } from "@features/design-system/variants/badge-pill";
import { BadgeDot } from "@features/design-system/variants/badge-dot";

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

type FeatureId =
  | "home"
  | "auth-login"
  | "dashboard"
  | "landing-page"
  | "design-system";

interface AuthVariant {
  id: string;
  label: string;
  component: ComponentType;
}

interface SkinOption {
  id: string;
  label: string;
  component: ComponentType<{ children: ReactNode; appName?: string; tagline?: string }>;
}

interface FeatureDef {
  id: FeatureId;
  label: string;
  icon: string;
  description: string;
  variantCount: number;
}

// ─────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────

const AUTH_VARIANTS: AuthVariant[] = [
  { id: "email-password", label: "Email + Password", component: EmailPasswordLogin },
  { id: "social-oauth", label: "Social OAuth", component: SocialOAuthLogin },
  { id: "hybrid", label: "Hybrid", component: HybridLogin },
];

const AUTH_SKINS: SkinOption[] = [
  { id: "glassmorphism", label: "Glassmorphism", component: GlassmorphismSkin },
  { id: "minimal", label: "Minimal Centered", component: MinimalCenteredSkin },
  { id: "split-screen", label: "Split Screen", component: SplitScreenSkin },
];

const DASHBOARD_VARIANTS = [
  { id: "stats-grid", label: "Stats Grid", component: DashboardStatsGrid },
  { id: "stats-with-chart", label: "Stats + Chart", component: StatsWithChartDashboard },
  { id: "activity-feed", label: "Activity Feed", component: ActivityFeedDashboard },
];

const LANDING_VARIANTS = [
  { id: "hero-centered", label: "Hero Centered", component: LandingHeroCentered },
  { id: "hero-split", label: "Hero Split", component: HeroSplitLanding },
  { id: "hero-video", label: "Hero Video", component: HeroVideoLanding },
];

const FEATURES: FeatureDef[] = [
  {
    id: "auth-login",
    label: "Auth Login",
    icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
    description: "3 variants x 3 skins = 9 login compositions",
    variantCount: 9,
  },
  {
    id: "dashboard",
    label: "Dashboard",
    icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
    description: "Stats grid, chart overlay, and activity feed",
    variantCount: 3,
  },
  {
    id: "landing-page",
    label: "Landing Page",
    icon: "M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25",
    description: "Centered, split, and video hero layouts",
    variantCount: 3,
  },
  {
    id: "design-system",
    label: "Design System",
    icon: "M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z",
    description: "Buttons, cards, inputs, badges -- 9 component variants",
    variantCount: 9,
  },
];

// ─────────────────────────────────────────────────────────────
// App
// ─────────────────────────────────────────────────────────────

export function App() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [activeFeature, setActiveFeature] = useState<FeatureId>("home");
  const [authVariant, setAuthVariant] = useState(0);
  const [authSkin, setAuthSkin] = useState(0);
  const [dashboardVariant, setDashboardVariant] = useState(0);
  const [landingVariant, setLandingVariant] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  function navigateTo(feature: FeatureId) {
    setActiveFeature(feature);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-neutral-950 text-text-primary">
      {/* ── Sidebar ────────────────────────────────────────── */}
      <aside
        className={`flex flex-col border-r border-white/[0.06] bg-neutral-950 transition-all duration-300 ${
          sidebarCollapsed ? "w-16" : "w-60"
        }`}
      >
        {/* Logo */}
        <div className="flex h-14 items-center gap-3 border-b border-white/[0.06] px-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500">
            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          {!sidebarCollapsed && (
            <span className="text-sm font-semibold text-white tracking-tight">
              App Factory
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-4">
          {!sidebarCollapsed && (
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
              Features
            </p>
          )}

          {/* Home */}
          <button
            onClick={() => navigateTo("home")}
            className={`group mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
              activeFeature === "home"
                ? "bg-white/[0.08] text-white"
                : "text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-200"
            }`}
          >
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
            {!sidebarCollapsed && <span>Overview</span>}
          </button>

          {/* Feature links */}
          {FEATURES.map((f) => (
            <button
              key={f.id}
              onClick={() => navigateTo(f.id)}
              className={`group mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                activeFeature === f.id
                  ? "bg-white/[0.08] text-white"
                  : "text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-200"
              }`}
            >
              <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
              </svg>
              {!sidebarCollapsed && (
                <span className="flex-1 text-left">{f.label}</span>
              )}
              {!sidebarCollapsed && (
                <span className="text-[10px] tabular-nums text-neutral-600">
                  {f.variantCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div className="border-t border-white/[0.06] p-2">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="flex w-full items-center justify-center rounded-lg p-2 text-neutral-500 hover:bg-white/[0.04] hover:text-neutral-300 transition-colors"
          >
            <svg
              className={`h-4 w-4 transition-transform ${sidebarCollapsed ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" />
            </svg>
          </button>
        </div>
      </aside>

      {/* ── Main ───────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* ── Top Bar ──────────────────────────────────────── */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.06] bg-neutral-950 px-6">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-neutral-500">Gallery</span>
            {activeFeature !== "home" && (
              <>
                <span className="text-neutral-600">/</span>
                <span className="text-neutral-200">
                  {FEATURES.find((f) => f.id === activeFeature)?.label ?? "Overview"}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Skin selector for auth */}
            {activeFeature === "auth-login" && (
              <div className="flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-0.5">
                {AUTH_SKINS.map((skin, i) => (
                  <button
                    key={skin.id}
                    onClick={() => setAuthSkin(i)}
                    className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                      authSkin === i
                        ? "bg-white/[0.1] text-white"
                        : "text-neutral-500 hover:text-neutral-300"
                    }`}
                  >
                    {skin.label}
                  </button>
                ))}
              </div>
            )}

            {/* Theme toggle */}
            <button
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-200 transition-colors"
            >
              {theme === "dark" ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* ── Content ──────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto">
          {activeFeature === "home" && (
            <HomeScreen onNavigate={navigateTo} />
          )}
          {activeFeature === "auth-login" && (
            <AuthLoginView
              variantIndex={authVariant}
              skinIndex={authSkin}
              onVariantChange={setAuthVariant}
            />
          )}
          {activeFeature === "dashboard" && (
            <DashboardView
              variantIndex={dashboardVariant}
              onVariantChange={setDashboardVariant}
            />
          )}
          {activeFeature === "landing-page" && (
            <LandingPageView
              variantIndex={landingVariant}
              onVariantChange={setLandingVariant}
            />
          )}
          {activeFeature === "design-system" && <DesignSystemView />}
        </main>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Home Screen
// ─────────────────────────────────────────────────────────────

function HomeScreen({ onNavigate }: { onNavigate: (id: FeatureId) => void }) {
  return (
    <div className="px-8 py-10">
      {/* Hero */}
      <div className="mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">
          Feature Gallery
        </h1>
        <p className="mt-3 max-w-xl text-base text-neutral-400 leading-relaxed">
          Browse the composable features that App Factory assembles into complete
          Next.js applications. Each feature ships with multiple variants and
          skins.
        </p>
      </div>

      {/* Feature cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <button
            key={f.id}
            onClick={() => onNavigate(f.id)}
            className="group relative overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] p-6 text-left transition-all hover:border-white/[0.12] hover:bg-white/[0.04]"
          >
            {/* Glow on hover */}
            <div className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100 bg-gradient-to-br from-primary-500/5 to-transparent" />

            <div className="relative">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06]">
                <svg
                  className="h-5 w-5 text-neutral-300 group-hover:text-primary-400 transition-colors"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
                </svg>
              </div>

              <h3 className="text-sm font-semibold text-neutral-200 group-hover:text-white transition-colors">
                {f.label}
              </h3>
              <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
                {f.description}
              </p>

              <div className="mt-4 flex items-center gap-1.5">
                <span className="inline-flex h-5 items-center rounded-full bg-primary-500/10 px-2 text-[10px] font-medium text-primary-400">
                  {f.variantCount} variant{f.variantCount > 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Quick stats */}
      <div className="mt-12 grid grid-cols-3 gap-6">
        {[
          { label: "Features", value: "4" },
          { label: "Variants", value: "24" },
          { label: "Compositions", value: "33" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-6 py-5"
          >
            <p className="text-2xl font-bold tracking-tight text-white">{stat.value}</p>
            <p className="mt-0.5 text-xs text-neutral-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Variant Tabs (reusable)
// ─────────────────────────────────────────────────────────────

function VariantTabs({
  variants,
  activeIndex,
  onChange,
}: {
  variants: { id: string; label: string }[];
  activeIndex: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-0.5">
      {variants.map((v, i) => (
        <button
          key={v.id}
          onClick={() => onChange(i)}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            activeIndex === i
              ? "bg-white/[0.1] text-white shadow-sm"
              : "text-neutral-500 hover:text-neutral-300"
          }`}
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Auth Login View
// ─────────────────────────────────────────────────────────────

function AuthLoginView({
  variantIndex,
  skinIndex,
  onVariantChange,
}: {
  variantIndex: number;
  skinIndex: number;
  onVariantChange: (i: number) => void;
}) {
  const Variant = AUTH_VARIANTS[variantIndex].component;
  const Skin = AUTH_SKINS[skinIndex].component;

  return (
    <div className="flex h-full flex-col">
      {/* Sub-header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-3">
        <VariantTabs
          variants={AUTH_VARIANTS}
          activeIndex={variantIndex}
          onChange={onVariantChange}
        />
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
          {AUTH_VARIANTS[variantIndex].label} + {AUTH_SKINS[skinIndex].label}
        </div>
      </div>

      {/* Preview frame */}
      <div className="flex-1 overflow-y-auto bg-neutral-900">
        <div className="mx-auto" style={{ minHeight: "100%" }}>
          <Skin appName="App Factory">
            <Variant />
          </Skin>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Dashboard View
// ─────────────────────────────────────────────────────────────

function DashboardView({
  variantIndex,
  onVariantChange,
}: {
  variantIndex: number;
  onVariantChange: (i: number) => void;
}) {
  const Variant = DASHBOARD_VARIANTS[variantIndex].component;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-3">
        <VariantTabs
          variants={DASHBOARD_VARIANTS}
          activeIndex={variantIndex}
          onChange={onVariantChange}
        />
        <span className="text-xs text-neutral-500">
          Full-width preview
        </span>
      </div>

      <div className="flex-1 overflow-y-auto bg-background">
        <Variant />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Landing Page View
// ─────────────────────────────────────────────────────────────

function LandingPageView({
  variantIndex,
  onVariantChange,
}: {
  variantIndex: number;
  onVariantChange: (i: number) => void;
}) {
  const Variant = LANDING_VARIANTS[variantIndex].component;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-3">
        <VariantTabs
          variants={LANDING_VARIANTS}
          activeIndex={variantIndex}
          onChange={onVariantChange}
        />
        <span className="text-xs text-neutral-500">
          Scrollable frame
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <Variant />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Design System View
// ─────────────────────────────────────────────────────────────

function DesignSystemView() {
  return (
    <div className="overflow-y-auto bg-background">
      <div className="mx-auto max-w-5xl px-8 py-10 space-y-16">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Design System</h2>
          <p className="mt-1 text-sm text-text-secondary">
            9 component variants across buttons, cards, inputs, and badges.
          </p>
        </div>

        {/* Buttons */}
        <section>
          <SectionLabel title="Buttons" count={3} />
          <div className="mt-4 space-y-8">
            <VariantBlock
              name="Gradient"
              file="design-system/variants/button-gradient.tsx"
            >
              <div className="flex flex-wrap gap-3 items-center">
                <ButtonGradient variant="primary">Primary</ButtonGradient>
                <ButtonGradient variant="secondary">Secondary</ButtonGradient>
                <ButtonGradient variant="danger">Danger</ButtonGradient>
                <ButtonGradient variant="primary" size="sm">Small</ButtonGradient>
                <ButtonGradient variant="primary" size="lg">Large</ButtonGradient>
                <ButtonGradient variant="primary" disabled>Disabled</ButtonGradient>
              </div>
            </VariantBlock>
            <VariantBlock
              name="Outline"
              file="design-system/variants/button-outline.tsx"
            >
              <div className="flex flex-wrap gap-3 items-center">
                <ButtonOutline variant="primary">Primary</ButtonOutline>
                <ButtonOutline variant="secondary">Secondary</ButtonOutline>
                <ButtonOutline variant="ghost">Ghost</ButtonOutline>
                <ButtonOutline variant="danger">Danger</ButtonOutline>
              </div>
            </VariantBlock>
            <VariantBlock
              name="Minimal"
              file="design-system/variants/button-minimal.tsx"
            >
              <div className="flex flex-wrap gap-3 items-center">
                <ButtonMinimal variant="primary">Primary</ButtonMinimal>
                <ButtonMinimal variant="secondary">Secondary</ButtonMinimal>
                <ButtonMinimal variant="muted">Muted</ButtonMinimal>
              </div>
            </VariantBlock>
          </div>
        </section>

        {/* Cards */}
        <section>
          <SectionLabel title="Cards" count={2} />
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Glass Card</CardTitle>
                <CardDescription>Frosted glass with backdrop blur and hover glow.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <BadgePill color="primary">Status</BadgePill>
                  <BadgePill color="success" variant="solid">Active</BadgePill>
                </div>
              </CardContent>
              <CardFooter>
                <ButtonGradient size="sm">Action</ButtonGradient>
              </CardFooter>
            </Card>
            <CardSolid>
              <CardSolidHeader>
                <CardSolidTitle>Solid Card</CardSolidTitle>
              </CardSolidHeader>
              <CardSolidContent>
                <p className="text-sm text-text-secondary">
                  Traditional solid surface with subtle borders.
                </p>
                <div className="mt-3 flex gap-2">
                  <ButtonOutline variant="primary" size="sm">Edit</ButtonOutline>
                  <ButtonOutline variant="ghost" size="sm">Cancel</ButtonOutline>
                </div>
              </CardSolidContent>
            </CardSolid>
          </div>
        </section>

        {/* Inputs */}
        <section>
          <SectionLabel title="Inputs" count={2} />
          <div className="mt-4 grid gap-8 md:grid-cols-2">
            <VariantBlock name="Standard" file="design-system/variants/input-standard.tsx">
              <div className="space-y-4">
                <InputStandard label="Full Name" placeholder="John Doe" />
                <InputStandard label="Email" type="email" placeholder="john@example.com" />
                <InputStandard label="With Error" error="This field is required" />
              </div>
            </VariantBlock>
            <VariantBlock name="Floating Label" file="design-system/variants/input-floating.tsx">
              <div className="space-y-4">
                <InputFloating label="Full Name" />
                <InputFloating label="Email Address" type="email" />
                <InputFloating label="Password" type="password" error="Must be at least 8 characters" />
              </div>
            </VariantBlock>
          </div>
        </section>

        {/* Badges */}
        <section>
          <SectionLabel title="Badges" count={2} />
          <div className="mt-4 space-y-6">
            <VariantBlock name="Pill" file="design-system/variants/badge-pill.tsx">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <BadgePill color="primary">Primary</BadgePill>
                  <BadgePill color="success">Success</BadgePill>
                  <BadgePill color="warning">Warning</BadgePill>
                  <BadgePill color="danger">Danger</BadgePill>
                  <BadgePill color="neutral">Neutral</BadgePill>
                </div>
                <div className="flex flex-wrap gap-2">
                  <BadgePill variant="solid" color="primary">Solid</BadgePill>
                  <BadgePill variant="outline" color="primary">Outline</BadgePill>
                  <BadgePill size="sm" color="success">Small</BadgePill>
                  <BadgePill size="lg" color="danger">Large</BadgePill>
                </div>
              </div>
            </VariantBlock>
            <VariantBlock name="Dot" file="design-system/variants/badge-dot.tsx">
              <div className="flex flex-wrap gap-3">
                <BadgeDot color="primary">Active</BadgeDot>
                <BadgeDot color="success">Online</BadgeDot>
                <BadgeDot color="warning">Away</BadgeDot>
                <BadgeDot color="danger">Offline</BadgeDot>
                <BadgeDot color="neutral">Unknown</BadgeDot>
              </div>
            </VariantBlock>
          </div>
        </section>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Shared sub-components
// ─────────────────────────────────────────────────────────────

function SectionLabel({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-center gap-3">
      <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
      <span className="inline-flex h-5 items-center rounded-full bg-neutral-100 dark:bg-white/[0.06] px-2 text-[10px] font-medium text-neutral-500">
        {count}
      </span>
    </div>
  );
}

function VariantBlock({
  name,
  file,
  children,
}: {
  name: string;
  file: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-baseline gap-3">
        <p className="text-sm font-medium text-text-primary">{name}</p>
        <p className="text-[11px] font-mono text-text-tertiary">{file}</p>
      </div>
      {children}
    </div>
  );
}
