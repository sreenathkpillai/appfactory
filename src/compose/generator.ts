import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import type { LoadedFeature } from "./catalog.js";
import type { VariantEntry } from "./variant-schema.js";
import type { SkinEntry } from "./skin-schema.js";
export type {
  ValidationResult,
  ValidationError,
  ValidationWarning,
} from "./validate-component.js";
export { validateGeneratedComponent } from "./validate-component.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GenerationContext {
  feature: LoadedFeature;
  variant: VariantEntry;
  variantSource: string;
  skin?: SkinEntry;
  skinSource?: string;
  serverFiles: ServerFile[];
  colorTokens: string[];
}

export interface ServerFile {
  /** Relative path within server/ (e.g., "auth.ts") */
  name: string;
  /** File content */
  content: string;
  /** File type: static (copy as-is), fragment (merge), prisma (merge into schema) */
  type: "static" | "fragment" | "prisma";
}

export interface GenerationPrompt {
  /** System prompt for the AI */
  system: string;
  /** User prompt with the actual request */
  user: string;
  /** Expected output format description */
  outputFormat: string;
}

export interface AppContext {
  appName: string;
  appSlug: string;
  appDescription: string;
  targetPath: string;
}

// ---------------------------------------------------------------------------
// Color tokens (standard Tailwind semantic tokens available in generated apps)
// ---------------------------------------------------------------------------

const SCALE_STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
const SCALE_NAMES = ["primary", "secondary", "tertiary", "neutral"];
const SEMANTIC_TOKENS = [
  "background", "foreground", "surface", "surface-elevated", "surface-glass",
  "surface-overlay", "surface-hover", "surface-alt",
  "text-primary", "text-secondary", "text-tertiary", "text-inverse", "text-muted",
  "border", "border-strong", "ring",
  "success", "warning", "error", "info",
];

function buildColorTokens(): string[] {
  const tokens: string[] = [];
  for (const name of SCALE_NAMES) {
    for (const step of SCALE_STEPS) {
      tokens.push(`${name}-${step}`);
    }
  }
  tokens.push(...SEMANTIC_TOKENS);
  return tokens;
}

// ---------------------------------------------------------------------------
// loadGenerationContext
// ---------------------------------------------------------------------------

export async function loadGenerationContext(
  feature: LoadedFeature,
  variantId: string,
  skinId?: string,
): Promise<GenerationContext> {
  // 1. Find variant
  const variant = feature.variants?.find((v) => v.id === variantId);
  if (!variant) {
    const available = feature.variants?.map((v) => v.id).join(", ") ?? "none";
    throw new Error(
      `Variant "${variantId}" not found in feature "${feature.manifest.id}". Available: ${available}`,
    );
  }

  // 2. Read variant source
  const variantPath = join(feature.dir, "variants", variant.file);
  const variantSource = await readFile(variantPath, "utf-8");

  // 3. Optionally find and read skin
  let skin: SkinEntry | undefined;
  let skinSource: string | undefined;

  if (skinId) {
    skin = feature.skins?.find((s) => s.id === skinId);
    if (!skin) {
      const available = feature.skins?.map((s) => s.id).join(", ") ?? "none";
      throw new Error(
        `Skin "${skinId}" not found in feature "${feature.manifest.id}". Available: ${available}`,
      );
    }
    const skinPath = join(feature.dir, "skins", skin.file);
    skinSource = await readFile(skinPath, "utf-8");
  }

  // 4. Read server files
  const serverFiles: ServerFile[] = [];
  const serverDir = feature.manifest.serverDir;

  if (serverDir) {
    const serverPath = join(feature.dir, serverDir);
    let entries: string[];

    try {
      entries = await readdir(serverPath);
    } catch {
      entries = [];
    }

    for (const entry of entries) {
      const filePath = join(serverPath, entry);
      const content = await readFile(filePath, "utf-8");

      let type: ServerFile["type"] = "static";
      if (entry.endsWith(".fragment.ts")) {
        type = "fragment";
      } else if (entry.endsWith(".prisma")) {
        type = "prisma";
      }

      serverFiles.push({ name: entry, content, type });
    }
  }

  // 5. Build color tokens
  const colorTokens = buildColorTokens();

  return {
    feature,
    variant,
    variantSource,
    skin,
    skinSource,
    serverFiles,
    colorTokens,
  };
}

// ---------------------------------------------------------------------------
// buildGenerationPrompt
// ---------------------------------------------------------------------------

export function buildGenerationPrompt(
  context: GenerationContext,
  appContext: AppContext,
): GenerationPrompt {
  const { feature, variant, variantSource, skin, skinSource, serverFiles, colorTokens } = context;
  const { appName, appSlug, appDescription, targetPath } = appContext;

  // --- System prompt ---
  const system = [
    "You are a React component generator for a Next.js 16 application.",
    "You combine functional variants with visual skins to produce production-ready components.",
    "",
    "Rules:",
    '- Add "use client" directive at the top when the component uses hooks, event handlers, or browser APIs.',
    "- Use Tailwind CSS semantic color tokens only — never hardcode hex values in classes.",
    `- Available color tokens: ${colorTokens.slice(0, 20).join(", ")}... (${colorTokens.length} total)`,
    "- All interactive elements must have data-testid attributes.",
    "- Use TypeScript strict mode — no `any` types, explicit return types on exported functions.",
    "- Import from @/ paths for project internals (e.g., @/lib/utils, @/components/ui/button).",
    "- Use ES module imports, not CommonJS require().",
    "- Output a single complete .tsx file with all necessary imports.",
  ].join("\n");

  // --- User prompt ---
  const userParts: string[] = [];

  userParts.push(`# Generate: ${feature.manifest.name} Component`);
  userParts.push("");
  userParts.push(`**App:** ${appName} (${appSlug}) — ${appDescription}`);
  userParts.push(`**Target file:** ${targetPath}`);
  userParts.push(`**Feature:** ${feature.manifest.name} — ${feature.manifest.description}`);
  userParts.push(`**Variant:** ${variant.id} (${variant.complexity} complexity) — ${variant.description}`);

  if (skin) {
    userParts.push(`**Skin:** ${skin.id} (${skin.style}, ${skin.mood}) — ${skin.description}`);
  }

  userParts.push("");

  // Use cases for context
  if (feature.manifest.useCases.length > 0) {
    userParts.push("## Use Cases");
    for (const uc of feature.manifest.useCases) {
      userParts.push(`- ${uc}`);
    }
    userParts.push("");
  }

  // Variant source
  userParts.push("## Variant Source (functional implementation)");
  userParts.push("```tsx");
  userParts.push(variantSource);
  userParts.push("```");
  userParts.push("");

  // Skin source
  if (skin && skinSource) {
    userParts.push("## Skin Source (visual treatment)");
    userParts.push("```tsx");
    userParts.push(skinSource);
    userParts.push("```");
    userParts.push("");
  }

  // Server files for reference
  if (serverFiles.length > 0) {
    userParts.push("## Server Files (for reference — do not include in output)");
    for (const sf of serverFiles) {
      userParts.push(`### ${sf.name} (${sf.type})`);
      userParts.push("```typescript");
      userParts.push(sf.content);
      userParts.push("```");
    }
    userParts.push("");
  }

  // Required test IDs
  userParts.push("## Required data-testid Attributes");
  for (const id of variant.testIds) {
    userParts.push(`- \`${id}\``);
  }
  userParts.push("");

  // Instructions
  userParts.push("## Instructions");
  userParts.push("1. Combine the variant's functionality with the skin's visual treatment.");
  userParts.push("2. Adapt copy and naming to the app context (use the app name and description).");
  userParts.push("3. Preserve ALL data-testid attributes from the variant.");
  userParts.push("4. Use the skin's layout and styling approach (glassmorphism, split-screen, etc.).");
  userParts.push("5. Use only Tailwind semantic color tokens — no hardcoded hex values.");
  userParts.push("6. Output a single complete TypeScript React component file.");

  const user = userParts.join("\n");

  // --- Output format ---
  const outputFormat = [
    "Output a single TypeScript React component file (.tsx) with:",
    "- All necessary imports at the top",
    '- "use client" directive if needed',
    "- A single default export (the main component)",
    "- All data-testid attributes from the variant preserved",
    "- The skin's layout/styling approach applied",
    "- No markdown fences — just the raw TypeScript code",
  ].join("\n");

  return { system, user, outputFormat };
}
