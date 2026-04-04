import { useState, useEffect } from "react";

// --- Design System Variants ---
import { ButtonGradient } from "@features/design-system/variants/button-gradient";
import { ButtonOutline } from "@features/design-system/variants/button-outline";
import { ButtonMinimal } from "@features/design-system/variants/button-minimal";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@features/design-system/variants/card-glass";
import { Card as CardSolid, CardHeader as CardSolidHeader, CardTitle as CardSolidTitle, CardContent as CardSolidContent } from "@features/design-system/variants/card-solid";
import { InputStandard as Input } from "@features/design-system/variants/input-standard";
import { InputFloating as FloatingInput } from "@features/design-system/variants/input-floating";
import { BadgePill } from "@features/design-system/variants/badge-pill";
import { BadgeDot } from "@features/design-system/variants/badge-dot";

type Section = "buttons" | "cards" | "inputs" | "badges" | "pages";

export function App() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [section, setSection] = useState<Section>("buttons");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <h1 className="font-bold text-lg">App Factory Component Gallery</h1>
          <div className="flex items-center gap-4">
            <nav className="flex gap-1">
              {(["buttons", "cards", "inputs", "badges", "pages"] as Section[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSection(s)}
                  className={`px-3 py-1.5 text-sm rounded-lg capitalize transition-colors ${
                    section === s
                      ? "bg-primary-500 text-white"
                      : "text-text-secondary hover:text-text-primary hover:bg-surface-hover"
                  }`}
                >
                  {s}
                </button>
              ))}
            </nav>
            <button
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-surface-hover transition-colors"
            >
              {theme === "light" ? "Dark" : "Light"}
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        {section === "buttons" && <ButtonSection />}
        {section === "cards" && <CardSection />}
        {section === "inputs" && <InputSection />}
        {section === "badges" && <BadgeSection />}
        {section === "pages" && <PageSection />}
      </main>
    </div>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-1 text-text-secondary">{subtitle}</p>
    </div>
  );
}

function VariantLabel({ name, file }: { name: string; file: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-lg font-semibold">{name}</h3>
      <p className="text-xs text-text-tertiary font-mono">{file}</p>
    </div>
  );
}

// ─── Buttons ────────────────────────────────────────────────

function ButtonSection() {
  return (
    <div className="space-y-12">
      <SectionHeader title="Buttons" subtitle="Three gradient, outline, and minimal button variants with CVA" />

      <div>
        <VariantLabel name="Gradient Button" file="design-system/variants/button-gradient.tsx" />
        <div className="flex flex-wrap gap-3 items-center">
          <ButtonGradient variant="primary">Primary</ButtonGradient>
          <ButtonGradient variant="secondary">Secondary</ButtonGradient>
          <ButtonGradient variant="danger">Danger</ButtonGradient>
          <ButtonGradient variant="primary" size="sm">Small</ButtonGradient>
          <ButtonGradient variant="primary" size="lg">Large</ButtonGradient>
          <ButtonGradient variant="primary" disabled>Disabled</ButtonGradient>
        </div>
      </div>

      <div>
        <VariantLabel name="Outline Button" file="design-system/variants/button-outline.tsx" />
        <div className="flex flex-wrap gap-3 items-center">
          <ButtonOutline variant="primary">Primary</ButtonOutline>
          <ButtonOutline variant="secondary">Secondary</ButtonOutline>
          <ButtonOutline variant="ghost">Ghost</ButtonOutline>
          <ButtonOutline variant="danger">Danger</ButtonOutline>
          <ButtonOutline variant="primary" size="sm">Small</ButtonOutline>
          <ButtonOutline variant="primary" size="lg">Large</ButtonOutline>
        </div>
      </div>

      <div>
        <VariantLabel name="Minimal Button" file="design-system/variants/button-minimal.tsx" />
        <div className="flex flex-wrap gap-3 items-center">
          <ButtonMinimal variant="primary">Primary</ButtonMinimal>
          <ButtonMinimal variant="secondary">Secondary</ButtonMinimal>
          <ButtonMinimal variant="muted">Muted</ButtonMinimal>
          <ButtonMinimal variant="primary" size="sm">Small</ButtonMinimal>
          <ButtonMinimal variant="primary" size="lg">Large</ButtonMinimal>
        </div>
      </div>
    </div>
  );
}

// ─── Cards ──────────────────────────────────────────────────

function CardSection() {
  return (
    <div className="space-y-12">
      <SectionHeader title="Cards" subtitle="Glass and solid card variants with compound sub-components" />

      <div>
        <VariantLabel name="Glass Card" file="design-system/variants/card-glass.tsx" />
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Glass Card</CardTitle>
              <CardDescription>A translucent card with backdrop blur and hover glow.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-secondary">This card uses the glassmorphism CSS utility with subtle border effects.</p>
            </CardContent>
            <CardFooter>
              <ButtonGradient size="sm">Action</ButtonGradient>
            </CardFooter>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Another Glass Card</CardTitle>
              <CardDescription>Cards can contain any content.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <BadgePill color="primary">Status</BadgePill>
                <BadgePill color="success" variant="solid">Active</BadgePill>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <VariantLabel name="Solid Card" file="design-system/variants/card-solid.tsx" />
        <div className="grid gap-6 md:grid-cols-2">
          <CardSolid>
            <CardSolidHeader>
              <CardSolidTitle>Solid Card</CardSolidTitle>
            </CardSolidHeader>
            <CardSolidContent>
              <p className="text-sm text-text-secondary">Traditional solid surface card with subtle borders and shadow on hover.</p>
            </CardSolidContent>
          </CardSolid>
          <CardSolid>
            <CardSolidHeader>
              <CardSolidTitle>With Actions</CardSolidTitle>
            </CardSolidHeader>
            <CardSolidContent>
              <div className="flex gap-2">
                <ButtonOutline variant="primary" size="sm">Edit</ButtonOutline>
                <ButtonOutline variant="ghost" size="sm">Cancel</ButtonOutline>
              </div>
            </CardSolidContent>
          </CardSolid>
        </div>
      </div>
    </div>
  );
}

// ─── Inputs ─────────────────────────────────────────────────

function InputSection() {
  return (
    <div className="space-y-12">
      <SectionHeader title="Inputs" subtitle="Standard and floating label input variants" />

      <div className="max-w-md space-y-8">
        <div>
          <VariantLabel name="Standard Input" file="design-system/variants/input-standard.tsx" />
          <div className="space-y-4">
            <Input label="Full Name" placeholder="John Doe" />
            <Input label="Email" type="email" placeholder="john@example.com" />
            <Input label="With Error" placeholder="Required field" error="This field is required" />
          </div>
        </div>

        <div>
          <VariantLabel name="Floating Input" file="design-system/variants/input-floating.tsx" />
          <div className="space-y-4">
            <FloatingInput label="Full Name" />
            <FloatingInput label="Email Address" type="email" />
            <FloatingInput label="Password" type="password" error="Must be at least 8 characters" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Badges ─────────────────────────────────────────────────

function BadgeSection() {
  return (
    <div className="space-y-12">
      <SectionHeader title="Badges" subtitle="Pill and dot status badge variants" />

      <div>
        <VariantLabel name="Pill Badge" file="design-system/variants/badge-pill.tsx" />
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <BadgePill color="primary">Primary</BadgePill>
            <BadgePill color="success">Success</BadgePill>
            <BadgePill color="warning">Warning</BadgePill>
            <BadgePill color="danger">Danger</BadgePill>
            <BadgePill color="neutral">Neutral</BadgePill>
          </div>
          <div className="flex flex-wrap gap-2">
            <BadgePill variant="solid" color="primary">Solid</BadgePill>
            <BadgePill variant="solid" color="success">Solid</BadgePill>
            <BadgePill variant="outline" color="primary">Outline</BadgePill>
            <BadgePill variant="outline" color="danger">Outline</BadgePill>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <BadgePill size="sm" color="primary">Small</BadgePill>
            <BadgePill size="md" color="primary">Medium</BadgePill>
            <BadgePill size="lg" color="primary">Large</BadgePill>
          </div>
        </div>
      </div>

      <div>
        <VariantLabel name="Dot Badge" file="design-system/variants/badge-dot.tsx" />
        <div className="flex flex-wrap gap-3">
          <BadgeDot color="primary">Active</BadgeDot>
          <BadgeDot color="success">Online</BadgeDot>
          <BadgeDot color="warning">Away</BadgeDot>
          <BadgeDot color="danger">Offline</BadgeDot>
          <BadgeDot color="neutral">Unknown</BadgeDot>
        </div>
      </div>
    </div>
  );
}

// ─── Pages ──────────────────────────────────────────────────

function PageSection() {
  return (
    <div className="space-y-8">
      <SectionHeader title="Page Variants" subtitle="Preview full-page components. Click to open in a new tab." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[
          { name: "Login — Email/Password", feature: "auth-login", variant: "email-password-basic" },
          { name: "Login — Social OAuth", feature: "auth-login", variant: "social-oauth" },
          { name: "Login — Hybrid", feature: "auth-login", variant: "hybrid" },
          { name: "Landing — Hero Centered", feature: "landing-page", variant: "hero-centered" },
          { name: "Landing — Hero Split", feature: "landing-page", variant: "hero-split" },
          { name: "Landing — Hero Video", feature: "landing-page", variant: "hero-video" },
          { name: "Dashboard — Stats Grid", feature: "dashboard", variant: "stats-grid" },
          { name: "Dashboard — Stats + Chart", feature: "dashboard", variant: "stats-with-chart" },
          { name: "Dashboard — Activity Feed", feature: "dashboard", variant: "activity-feed" },
        ].map((item) => (
          <a
            key={`${item.feature}/${item.variant}`}
            href={`/preview/${item.feature}/${item.variant}`}
            className="block rounded-xl border border-border bg-surface p-5 hover:bg-surface-hover hover:border-primary-300 transition-all"
          >
            <p className="font-semibold text-text-primary">{item.name}</p>
            <p className="mt-1 text-xs text-text-tertiary font-mono">
              features/{item.feature}/variants/{item.variant}.tsx
            </p>
          </a>
        ))}
      </div>
      <p className="text-sm text-text-tertiary">
        Page previews require route setup. Use the gallery above for interactive component testing.
      </p>
    </div>
  );
}
