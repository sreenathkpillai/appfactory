import { generatePalettes, generateScale } from "../colors/palette.js";
import type { ColorScale } from "../colors/palette.js";

export interface ColorInput {
  primary: string;
  secondary: string;
  accent: string;
  success?: string;
  warning?: string;
  error?: string;
  info?: string;
}

function cssScaleVars(name: string, scale: ColorScale): string {
  return Object.entries(scale)
    .map(([step, hex]) => `  --${name}-${step}: ${hex};`)
    .join("\n");
}

function themeColorVars(name: string, scale: ColorScale): string {
  return Object.entries(scale)
    .map(([step]) => `  --color-${name}-${step}: var(--${name}-${step});`)
    .join("\n");
}

function darkInvertedScale(name: string, scale: ColorScale): string {
  const steps = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
  const reversed = [...steps].reverse();
  return steps
    .map((step, i) => `  --${name}-${step}: ${scale[reversed[i]]};`)
    .join("\n");
}

export function generateColorCSS(input: ColorInput): string {
  const {
    primary,
    secondary,
    accent,
    success = "#10b981",
    warning = "#f59e0b",
    error = "#ef4444",
    info = "#3b82f6",
  } = input;

  const palettes = generatePalettes({ primary, secondary, accent });

  return `/* Enable class-based dark mode for Tailwind v4 (next-themes adds .dark class) */
@custom-variant dark (&:where(.dark, .dark *));

/* --- Palette Source ---
   Primary:   ${primary}
   Secondary: ${secondary}
   Accent:    ${accent}
*/

:root {
  /* Primary scale */
${cssScaleVars("primary", palettes.primary)}

  /* Secondary scale */
${cssScaleVars("secondary", palettes.secondary)}

  /* Accent scale */
${cssScaleVars("accent", palettes.accent)}

  /* Neutrals */
${cssScaleVars("neutral", palettes.neutral)}

  /* Semantic */
  --success: ${success};
  --warning: ${warning};
  --error:   ${error};
  --info:    ${info};

  /* Surfaces */
  --background:           ${palettes.neutral["50"]};
  --foreground:           ${palettes.neutral["950"]};
  --surface:              #ffffff;
  --surface-elevated:     #ffffff;
  --surface-glass:        rgba(255, 255, 255, 0.72);
  --surface-glass-strong: rgba(255, 255, 255, 0.92);
  --surface-glass-border: rgba(0, 0, 0, 0.08);
  --surface-overlay:      rgba(0, 0, 0, 0.5);

  /* Text */
  --text-primary:   ${palettes.neutral["900"]};
  --text-secondary: ${palettes.neutral["500"]};
  --text-tertiary:  ${palettes.neutral["400"]};
  --text-inverse:   #ffffff;

  /* Borders */
  --border:        ${palettes.neutral["200"]};
  --border-strong: ${palettes.neutral["300"]};
  --ring:          ${palettes.primary["500"]};

  /* Surface variants */
  --surface-hover: ${palettes.neutral["100"]};
  --surface-alt:   ${palettes.neutral["50"]};
  --text-muted:    var(--text-tertiary);

  /* Sidebar */
  --sidebar-bg:     ${palettes.neutral["950"]};
  --sidebar-text:   ${palettes.neutral["100"]};
  --sidebar-hover:  rgba(255, 255, 255, 0.08);
  --sidebar-active: rgba(255, 255, 255, 0.15);
}

/* --- Dark Mode --- */
.dark {
  /* Primary - same hues, lighter tints for dark backgrounds */
${darkInvertedScale("primary", palettes.primary)}

  /* Secondary */
${darkInvertedScale("secondary", palettes.secondary)}

  /* Accent */
${darkInvertedScale("accent", palettes.accent)}

  /* Neutrals */
${darkInvertedScale("neutral", palettes.neutral)}

  /* Surfaces */
  --background:           ${palettes.neutral["950"]};
  --foreground:           ${palettes.neutral["50"]};
  --surface:              ${palettes.neutral["900"]};
  --surface-elevated:     ${palettes.neutral["800"]};
  --surface-glass:        rgba(14, 20, 36, 0.78);
  --surface-glass-strong: rgba(10, 15, 28, 0.90);
  --surface-glass-border: rgba(255, 255, 255, 0.08);
  --surface-overlay:      rgba(0, 0, 0, 0.7);

  /* Text */
  --text-primary:   ${palettes.neutral["50"]};
  --text-secondary: ${palettes.neutral["400"]};
  --text-tertiary:  ${palettes.neutral["500"]};
  --text-inverse:   ${palettes.neutral["950"]};

  /* Surface variants */
  --surface-hover: ${palettes.neutral["800"]};
  --surface-alt:   ${palettes.neutral["900"]};
  --text-muted:    var(--text-tertiary);

  /* Borders */
  --border:        ${palettes.neutral["800"]};
  --border-strong: ${palettes.neutral["700"]};
  --ring:          ${palettes.primary["500"]};
}

/* --- Tailwind Theme Mapping --- */
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-surface: var(--surface);
  --color-surface-elevated: var(--surface-elevated);
  --color-surface-glass: var(--surface-glass);
  --color-surface-overlay: var(--surface-overlay);
  --color-surface-hover: var(--surface-hover);
  --color-surface-alt: var(--surface-alt);
  --color-text-muted: var(--text-muted);

${themeColorVars("primary", palettes.primary)}

${themeColorVars("secondary", palettes.secondary)}

${themeColorVars("accent", palettes.accent)}

${themeColorVars("neutral", palettes.neutral)}

  --color-text-primary: var(--text-primary);
  --color-text-secondary: var(--text-secondary);
  --color-text-tertiary: var(--text-tertiary);
  --color-text-inverse: var(--text-inverse);

  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-ring: var(--ring);

  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-error: var(--error);
  --color-info: var(--info);
}

/* --- Base Styles --- */
body {
  background: var(--background);
  color: var(--foreground);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* --- Glassmorphism Utilities --- */
.glass {
  background: var(--surface-glass);
  -webkit-backdrop-filter: blur(16px) saturate(1.8);
  border: 1px solid var(--surface-glass-border);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04);
}

.glass-subtle {
  background: var(--surface-glass);
  -webkit-backdrop-filter: blur(8px) saturate(1.4);
  border: 1px solid var(--surface-glass-border);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.03);
}

.glass-strong {
  background: var(--surface-glass-strong);
  -webkit-backdrop-filter: blur(40px) saturate(1.8);
  border: 1px solid var(--surface-glass-border);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.04);
}

@supports (backdrop-filter: blur(1px)) {
  .glass { backdrop-filter: blur(16px) saturate(1.8); }
  .glass-subtle { backdrop-filter: blur(8px) saturate(1.4); }
  .glass-strong { backdrop-filter: blur(40px) saturate(1.8); }
}

.dark .glass {
  background: rgba(20, 28, 46, 0.75);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.dark .glass-strong {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

/* --- Glow Effects --- */
.glow-primary {
  box-shadow: 0 0 20px color-mix(in srgb, var(--primary-500) 15%, transparent),
              0 0 60px color-mix(in srgb, var(--primary-500) 5%, transparent);
}

/* --- Card Hover Glow --- */
.hover-glow {
  transition: box-shadow 0.3s ease, transform 0.3s ease, border-color 0.3s ease;
}
.hover-glow:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.08);
  border-color: var(--border-strong);
}

/* --- Gradient Text --- */
.text-gradient {
  background: linear-gradient(135deg, var(--primary-500), var(--secondary-500), var(--accent-500));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* --- Custom Scrollbar --- */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--neutral-300); border-radius: 3px; }
.dark ::-webkit-scrollbar-thumb { background: var(--neutral-600); }
* { scrollbar-width: thin; scrollbar-color: var(--neutral-300) transparent; }
.dark * { scrollbar-color: var(--neutral-600) transparent; }

/* --- Selection --- */
::selection { background: var(--primary-500); color: white; }

/* --- Focus Ring --- */
.focus-ring { outline: none; }
.focus-ring:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }

/* --- Gradient Mesh Background --- */
.gradient-mesh {
  background:
    radial-gradient(at 20% 20%, var(--primary-200) 0%, transparent 50%),
    radial-gradient(at 80% 80%, var(--accent-200) 0%, transparent 50%),
    radial-gradient(at 60% 30%, var(--secondary-200) 0%, transparent 40%);
}
.dark .gradient-mesh {
  background:
    radial-gradient(at 20% 20%, color-mix(in srgb, var(--primary-500) 20%, transparent) 0%, transparent 50%),
    radial-gradient(at 80% 80%, color-mix(in srgb, var(--accent-500) 10%, transparent) 0%, transparent 50%);
}

/* --- Sidebar Gradient --- */
.sidebar-gradient {
  background: linear-gradient(180deg, var(--sidebar-bg) 0%, color-mix(in srgb, var(--sidebar-bg) 90%, black) 100%);
}

/* --- Fluid Typography --- */
.heading-display {
  font-size: clamp(3rem, 5vw + 1rem, 5.5rem);
  line-height: 1.02;
  letter-spacing: -0.03em;
  font-weight: 800;
}

/* --- Reduced Motion --- */
@media (prefers-reduced-motion: reduce) {
  .pulse-dot::after { animation: none; }
}
`;
}
