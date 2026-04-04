"use client";
import { useState } from "react";

// --- Buttons ---
import ButtonGradient from "@features/design-system/variants/buttons/button-gradient";
import ButtonOutline from "@features/design-system/variants/buttons/button-outline";
import ButtonMinimal from "@features/design-system/variants/buttons/button-minimal";
import ButtonGlow from "@features/design-system/variants/buttons/button-glow";
import ButtonMagnetic from "@features/design-system/variants/buttons/button-magnetic";
import ButtonPill from "@features/design-system/variants/buttons/button-pill";
import ButtonSplitIcon from "@features/design-system/variants/buttons/button-split-icon";
import ButtonLiquid from "@features/design-system/variants/buttons/button-liquid";

// --- Cards ---
import CardGlass, { CardHeader as GH, CardTitle as GT, CardContent as GC } from "@features/design-system/variants/cards/card-glass";
import CardSolid, { CardHeader as SH, CardTitle as ST, CardContent as SC } from "@features/design-system/variants/cards/card-solid";
import CardBento, { CardHeader as BH, CardTitle as BT, CardContent as BC } from "@features/design-system/variants/cards/card-bento";
import CardElevated, { CardHeader as EH, CardTitle as ET, CardContent as EC } from "@features/design-system/variants/cards/card-elevated";
import CardBordered, { CardHeader as BoH, CardTitle as BoT, CardContent as BoC } from "@features/design-system/variants/cards/card-bordered";
import CardInteractive, { CardHeader as IH, CardTitle as IT, CardContent as IC } from "@features/design-system/variants/cards/card-interactive";
import CardSpotlight, { CardHeader as SpH, CardTitle as SpT, CardContent as SpC } from "@features/design-system/variants/cards/card-spotlight";

// --- Inputs ---
import InputStandard from "@features/design-system/variants/inputs/input-standard";
import InputFloating from "@features/design-system/variants/inputs/input-floating";
import InputUnderline from "@features/design-system/variants/inputs/input-underline";
import InputPill from "@features/design-system/variants/inputs/input-pill";
import InputSearch from "@features/design-system/variants/inputs/input-search";
import InputTextarea from "@features/design-system/variants/inputs/input-textarea";
import InputSelect from "@features/design-system/variants/inputs/input-select";

// --- Badges ---
import BadgePill from "@features/design-system/variants/badges/badge-pill";
import BadgeDot from "@features/design-system/variants/badges/badge-dot";
import BadgeGlow from "@features/design-system/variants/badges/badge-glow";
import BadgeCount from "@features/design-system/variants/badges/badge-count";
import BadgeTag from "@features/design-system/variants/badges/badge-tag";
import BadgeRemovable from "@features/design-system/variants/badges/badge-removable";
import BadgeStatusBar from "@features/design-system/variants/badges/badge-status-bar";

// --- Toggles ---
import ToggleSwitch from "@features/design-system/variants/toggles/toggle-switch";
import ToggleCheckbox from "@features/design-system/variants/toggles/toggle-checkbox";
import ToggleRadio from "@features/design-system/variants/toggles/toggle-radio";

// --- Avatars ---
import AvatarInitials from "@features/design-system/variants/avatars/avatar-initials";
import AvatarImage from "@features/design-system/variants/avatars/avatar-image";
import AvatarGroup from "@features/design-system/variants/avatars/avatar-group";

type Section = "buttons" | "cards" | "inputs" | "badges" | "toggles" | "avatars";

function SectionLabel({ children }: { children: string }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-widest text-primary-400 dark:text-primary-500 mb-4">
      {children}
    </h3>
  );
}

function ComponentRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <p className="text-sm font-medium text-primary-600 dark:text-primary-300 mb-3">{label}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

function ButtonsSection() {
  return (
    <div>
      <SectionLabel>Buttons — 8 Variants</SectionLabel>
      <ComponentRow label="Gradient">
        <ButtonGradient>Primary</ButtonGradient>
        <ButtonGradient visual="secondary">Secondary</ButtonGradient>
        <ButtonGradient visual="danger">Danger</ButtonGradient>
        <ButtonGradient size="sm">Small</ButtonGradient>
        <ButtonGradient loading>Loading</ButtonGradient>
        <ButtonGradient disabled>Disabled</ButtonGradient>
      </ComponentRow>
      <ComponentRow label="Outline">
        <ButtonOutline>Primary</ButtonOutline>
        <ButtonOutline visual="secondary">Secondary</ButtonOutline>
        <ButtonOutline visual="ghost">Ghost</ButtonOutline>
      </ComponentRow>
      <ComponentRow label="Minimal">
        <ButtonMinimal>Text Action</ButtonMinimal>
        <ButtonMinimal visual="danger">Remove</ButtonMinimal>
      </ComponentRow>
      <ComponentRow label="Glow">
        <ButtonGlow>Glow Default</ButtonGlow>
        <ButtonGlow visual="danger">Glow Danger</ButtonGlow>
      </ComponentRow>
      <ComponentRow label="Magnetic (hover me)">
        <ButtonMagnetic>Magnetic Button</ButtonMagnetic>
      </ComponentRow>
      <ComponentRow label="Pill">
        <ButtonPill>Pill Button</ButtonPill>
        <ButtonPill visual="outline">Pill Outline</ButtonPill>
      </ComponentRow>
      <ComponentRow label="Split Icon">
        <ButtonSplitIcon icon={<span>↓</span>}>Download</ButtonSplitIcon>
        <ButtonSplitIcon icon={<span>→</span>} iconPosition="right">Next</ButtonSplitIcon>
      </ComponentRow>
      <ComponentRow label="Liquid (hover me)">
        <ButtonLiquid>Liquid Morph</ButtonLiquid>
        <ButtonLiquid visual="secondary">Secondary</ButtonLiquid>
      </ComponentRow>
    </div>
  );
}

function CardsSection() {
  return (
    <div>
      <SectionLabel>Cards — 7 Variants</SectionLabel>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <CardGlass><GH><GT>Glass Card</GT></GH><GC><p className="text-sm text-primary-600 dark:text-primary-300">Glassmorphism with backdrop blur and hover glow.</p></GC></CardGlass>
        <CardSolid><SH><ST>Solid Card</ST></SH><SC><p className="text-sm text-primary-600 dark:text-primary-300">Clean solid surface with subtle shadow.</p></SC></CardSolid>
        <CardElevated><EH><ET>Elevated Card</ET></EH><EC><p className="text-sm text-primary-600 dark:text-primary-300">Layered shadows with lift on hover.</p></EC></CardElevated>
        <CardBordered><BoH><BoT>Bordered Card</BoT></BoH><BoC><p className="text-sm text-primary-600 dark:text-primary-300">Minimal border, accent on hover.</p></BoC></CardBordered>
        <CardInteractive><IH><IT>Interactive Card</IT></IH><IC><p className="text-sm text-primary-600 dark:text-primary-300">Cursor-tracking spotlight effect.</p></IC></CardInteractive>
        <CardSpotlight><SpH><SpT>Spotlight Card</SpT></SpH><SpC><p className="text-sm text-primary-600 dark:text-primary-300">Rotating gradient border on hover.</p></SpC></CardSpotlight>
        <CardBento span="2x1"><BH><BT>Bento 2x1</BT></BH><BC><p className="text-sm text-primary-600 dark:text-primary-300">Bento grid card spanning 2 columns.</p></BC></CardBento>
      </div>
    </div>
  );
}

function InputsSection() {
  return (
    <div>
      <SectionLabel>Inputs — 7 Variants</SectionLabel>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
        <InputStandard id="std" label="Standard Input" placeholder="Enter text..." />
        <InputFloating id="float" label="Floating Label" placeholder=" " />
        <InputUnderline id="under" label="Underline Input" placeholder="Type here..." />
        <InputPill id="pill" label="Pill Input" placeholder="Search..." />
        <InputSearch id="search" placeholder="Search components..." />
        <InputTextarea id="textarea" label="Textarea" placeholder="Write something..." maxLength={200} />
        <InputSelect id="sel" label="Select" options={[{ value: "a", label: "Option A" }, { value: "b", label: "Option B" }, { value: "c", label: "Option C" }]} placeholder="Choose one" />
        <InputStandard id="err" label="Error State" error="This field is required" placeholder="..." />
      </div>
    </div>
  );
}

function BadgesSection() {
  const [count, setCount] = useState(5);
  return (
    <div>
      <SectionLabel>Badges — 7 Variants</SectionLabel>
      <ComponentRow label="Pill">
        <BadgePill>Default</BadgePill>
        <BadgePill color="success">Success</BadgePill>
        <BadgePill color="error">Error</BadgePill>
        <BadgePill color="warning">Warning</BadgePill>
        <BadgePill visual="subtle" color="info">Subtle Info</BadgePill>
        <BadgePill visual="outline" color="accent">Outline</BadgePill>
      </ComponentRow>
      <ComponentRow label="Dot">
        <BadgeDot color="success">Online</BadgeDot>
        <BadgeDot color="error">Offline</BadgeDot>
        <BadgeDot color="warning" animated>Syncing</BadgeDot>
      </ComponentRow>
      <ComponentRow label="Glow">
        <BadgeGlow>Default Glow</BadgeGlow>
        <BadgeGlow color="success">Success Glow</BadgeGlow>
        <BadgeGlow color="error">Error Glow</BadgeGlow>
      </ComponentRow>
      <ComponentRow label="Count (click to increment)">
        <button onClick={() => setCount((c) => c + 1)} className="text-sm text-primary-500 underline">+1</button>
        <BadgeCount count={count} />
        <BadgeCount count={150} max={99} color="secondary" />
      </ComponentRow>
      <ComponentRow label="Tag">
        <BadgeTag>Category</BadgeTag>
        <BadgeTag color="success">Published</BadgeTag>
        <BadgeTag color="warning">Draft</BadgeTag>
      </ComponentRow>
      <ComponentRow label="Removable">
        <BadgeRemovable onRemove={() => {}}>React</BadgeRemovable>
        <BadgeRemovable color="secondary" onRemove={() => {}}>TypeScript</BadgeRemovable>
      </ComponentRow>
      <ComponentRow label="Status Bar">
        <BadgeStatusBar progress={75} color="success">75% Complete</BadgeStatusBar>
        <BadgeStatusBar progress={30} color="warning">In Progress</BadgeStatusBar>
        <BadgeStatusBar progress={100} color="info">Done</BadgeStatusBar>
      </ComponentRow>
    </div>
  );
}

function TogglesSection() {
  const [sw, setSw] = useState(false);
  const [cb, setCb] = useState(false);
  const [radio, setRadio] = useState("a");
  return (
    <div>
      <SectionLabel>Toggles — 3 Variants</SectionLabel>
      <div className="space-y-6 max-w-md">
        <ToggleSwitch label="Enable notifications" checked={sw} onChange={setSw} />
        <ToggleCheckbox label="Accept terms and conditions" checked={cb} onChange={setCb} />
        <div className="space-y-3">
          <ToggleRadio name="plan" value="a" label="Free plan" checked={radio === "a"} onChange={() => setRadio("a")} />
          <ToggleRadio name="plan" value="b" label="Pro plan" checked={radio === "b"} onChange={() => setRadio("b")} />
          <ToggleRadio name="plan" value="c" label="Enterprise" checked={radio === "c"} onChange={() => setRadio("c")} />
        </div>
      </div>
    </div>
  );
}

function AvatarsSection() {
  return (
    <div>
      <SectionLabel>Avatars — 3 Variants</SectionLabel>
      <ComponentRow label="Initials">
        <AvatarInitials name="Steve Alston" size="sm" />
        <AvatarInitials name="Sreenath Pillai" size="md" />
        <AvatarInitials name="Jane Rivera" size="lg" />
      </ComponentRow>
      <ComponentRow label="Image (with fallback)">
        <AvatarImage name="Steve Alston" src="https://picsum.photos/seed/steve/200/200" alt="Steve" size="md" />
        <AvatarImage name="Bad URL" src="https://invalid-url-test.xyz/nope.jpg" alt="Fallback" size="md" />
      </ComponentRow>
      <ComponentRow label="Group">
        <AvatarGroup
          avatars={[
            { name: "Steve Alston" },
            { name: "Sreenath Pillai" },
            { name: "Jane Rivera" },
            { name: "Alex Chen" },
            { name: "Morgan Lee" },
          ]}
          max={3}
          size="md"
        />
      </ComponentRow>
    </div>
  );
}

const sections: { id: Section; label: string }[] = [
  { id: "buttons", label: "Buttons" },
  { id: "cards", label: "Cards" },
  { id: "inputs", label: "Inputs" },
  { id: "badges", label: "Badges" },
  { id: "toggles", label: "Toggles" },
  { id: "avatars", label: "Avatars" },
];

export default function App() {
  const [active, setActive] = useState<Section>("buttons");
  const [dark, setDark] = useState(false);

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-50 transition-colors">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-primary-50/80 dark:bg-primary-950/80 backdrop-blur-xl border-b border-primary-200 dark:border-primary-800">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-lg font-semibold tracking-tight">App Factory Design System</h1>
            <div className="flex items-center gap-4">
              <span className="text-xs text-primary-400 dark:text-primary-500">35 variants</span>
              <button
                onClick={() => setDark(!dark)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-primary-100 dark:bg-primary-800 hover:bg-primary-200 dark:hover:bg-primary-700 transition-colors"
              >
                {dark ? "Light" : "Dark"}
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-8 flex gap-8">
          {/* Sidebar Nav */}
          <nav className="w-48 shrink-0">
            <ul className="space-y-1 sticky top-24">
              {sections.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => setActive(s.id)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                      active === s.id
                        ? "bg-primary-100 dark:bg-primary-800 text-primary-900 dark:text-primary-50 font-medium"
                        : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                    }`}
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Content */}
          <main className="flex-1 min-w-0">
            {active === "buttons" && <ButtonsSection />}
            {active === "cards" && <CardsSection />}
            {active === "inputs" && <InputsSection />}
            {active === "badges" && <BadgesSection />}
            {active === "toggles" && <TogglesSection />}
            {active === "avatars" && <AvatarsSection />}
          </main>
        </div>
      </div>
    </div>
  );
}
