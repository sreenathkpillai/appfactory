import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { LoadedFeature } from "./catalog.js";
import type { VariantEntry } from "./variant-schema.js";
import type { SkinEntry } from "./skin-schema.js";
import { validateGeneratedComponent } from "./validate-component.js";
import type { GenerationContext } from "./generator.js";

// ---------------------------------------------------------------------------
// Variant Bootstrapping
// ---------------------------------------------------------------------------

export interface VariantBootstrapPrompt {
  featureId: string;
  referenceSource: string;
  referenceEntry: VariantEntry;
  newVariantId: string;
  description: string;
  existingVariantIds: string[];
}

export interface BootstrapVariantOptions {
  feature: LoadedFeature;
  /** Existing variant to use as RAG context */
  referenceVariantId: string;
  /** Description of the new variant to generate */
  description: string;
  /** New variant ID */
  newVariantId: string;
  /** Callback that generates the variant TSX source */
  generateVariant: (prompt: VariantBootstrapPrompt) => Promise<string>;
}

export interface BootstrapResult {
  success: boolean;
  filePath?: string;
  variantEntry?: VariantEntry;
  validationErrors?: string[];
}

export async function bootstrapVariant(
  options: BootstrapVariantOptions,
): Promise<BootstrapResult> {
  const { feature, referenceVariantId, description, newVariantId, generateVariant } = options;

  // 1. Find the reference variant
  const refEntry = feature.variants?.find((v) => v.id === referenceVariantId);
  if (!refEntry) {
    const available = feature.variants?.map((v) => v.id).join(", ") ?? "none";
    return {
      success: false,
      validationErrors: [
        `Reference variant "${referenceVariantId}" not found. Available: ${available}`,
      ],
    };
  }

  // 2. Load reference source
  const refSourcePath = join(feature.dir, "variants", refEntry.file);
  let referenceSource: string;
  try {
    referenceSource = await readFile(refSourcePath, "utf-8");
  } catch (err) {
    return {
      success: false,
      validationErrors: [
        `Failed to read reference variant source: ${err instanceof Error ? err.message : String(err)}`,
      ],
    };
  }

  // 3. Build prompt for AI callback
  const existingVariantIds = feature.variants?.map((v) => v.id) ?? [];
  const prompt: VariantBootstrapPrompt = {
    featureId: feature.manifest.id,
    referenceSource,
    referenceEntry: refEntry,
    newVariantId,
    description,
    existingVariantIds,
  };

  // 4. Call AI callback
  let generatedSource: string;
  try {
    generatedSource = await generateVariant(prompt);
  } catch (err) {
    return {
      success: false,
      validationErrors: [
        `AI generation failed: ${err instanceof Error ? err.message : String(err)}`,
      ],
    };
  }

  // 5. Build a new variant entry (inheriting structure from reference)
  const newEntry: VariantEntry = {
    id: newVariantId,
    file: `${newVariantId}.tsx`,
    description,
    whenToUse: description,
    capabilities: [],
    complexity: refEntry.complexity,
    dependencies: [...refEntry.dependencies],
    testIds: extractTestIds(generatedSource),
  };

  // 6. Validate the generated source
  const validationContext = buildMinimalContext(feature, newEntry, generatedSource);
  const result = validateGeneratedComponent(generatedSource, validationContext);

  if (!result.passed) {
    return {
      success: false,
      validationErrors: result.errors.map((e) => `[${e.gate}] ${e.message}`),
    };
  }

  // 7. Write the file
  const variantsDir = join(feature.dir, "variants");
  await mkdir(variantsDir, { recursive: true });
  const filePath = join(variantsDir, newEntry.file);
  await writeFile(filePath, generatedSource, "utf-8");

  // 8. Update variant.json
  await updateVariantJson(variantsDir, newEntry);

  return { success: true, filePath, variantEntry: newEntry };
}

// ---------------------------------------------------------------------------
// Skin Bootstrapping
// ---------------------------------------------------------------------------

export interface SkinBootstrapPrompt {
  featureId: string;
  referenceSource?: string;
  referenceEntry?: SkinEntry;
  newSkinId: string;
  description: string;
  existingSkinIds: string[];
  variantSource: string;
}

export interface BootstrapSkinOptions {
  feature: LoadedFeature;
  referenceSkinId?: string;
  description: string;
  newSkinId: string;
  generateSkin: (prompt: SkinBootstrapPrompt) => Promise<string>;
}

export async function bootstrapSkin(
  options: BootstrapSkinOptions,
): Promise<BootstrapResult> {
  const { feature, referenceSkinId, description, newSkinId, generateSkin } = options;

  // 1. Optionally load reference skin
  let referenceSource: string | undefined;
  let referenceEntry: SkinEntry | undefined;

  if (referenceSkinId) {
    referenceEntry = feature.skins?.find((s) => s.id === referenceSkinId);
    if (!referenceEntry) {
      const available = feature.skins?.map((s) => s.id).join(", ") ?? "none";
      return {
        success: false,
        validationErrors: [
          `Reference skin "${referenceSkinId}" not found. Available: ${available}`,
        ],
      };
    }

    const refPath = join(feature.dir, "skins", referenceEntry.file);
    try {
      referenceSource = await readFile(refPath, "utf-8");
    } catch (err) {
      return {
        success: false,
        validationErrors: [
          `Failed to read reference skin source: ${err instanceof Error ? err.message : String(err)}`,
        ],
      };
    }
  }

  // 2. Load a variant source for context (use first available)
  let variantSource = "// No variant source available";
  const firstVariant = feature.variants?.[0];
  if (firstVariant) {
    const vPath = join(feature.dir, "variants", firstVariant.file);
    try {
      variantSource = await readFile(vPath, "utf-8");
    } catch {
      // Keep the fallback
    }
  }

  // 3. Build prompt for AI callback
  const existingSkinIds = feature.skins?.map((s) => s.id) ?? [];
  const prompt: SkinBootstrapPrompt = {
    featureId: feature.manifest.id,
    referenceSource,
    referenceEntry,
    newSkinId,
    description,
    existingSkinIds,
    variantSource,
  };

  // 4. Call AI callback
  let generatedSource: string;
  try {
    generatedSource = await generateSkin(prompt);
  } catch (err) {
    return {
      success: false,
      validationErrors: [
        `AI generation failed: ${err instanceof Error ? err.message : String(err)}`,
      ],
    };
  }

  // 5. Build a new skin entry
  const compatibleWith = feature.variants?.map((v) => v.id) ?? ["*"];
  const newEntry: SkinEntry = {
    id: newSkinId,
    file: `${newSkinId}.tsx`,
    description,
    mood: "custom",
    style: "custom",
    bestFor: [],
    colorTokensUsed: extractColorTokens(generatedSource),
    compatibleWith,
  };

  // 6. Validate the generated source using a minimal context
  if (firstVariant) {
    const validationContext = buildMinimalContext(feature, firstVariant, generatedSource);
    const result = validateGeneratedComponent(generatedSource, validationContext);

    // For skins, testId errors are warnings not blockers — skins wrap variants
    const blockingErrors = result.errors.filter((e) => e.gate !== "testids");
    if (blockingErrors.length > 0) {
      return {
        success: false,
        validationErrors: blockingErrors.map((e) => `[${e.gate}] ${e.message}`),
      };
    }
  }

  // 7. Write the file
  const skinsDir = join(feature.dir, "skins");
  await mkdir(skinsDir, { recursive: true });
  const filePath = join(skinsDir, newEntry.file);
  await writeFile(filePath, generatedSource, "utf-8");

  // 8. Update skin.json
  await updateSkinJson(skinsDir, newEntry);

  return { success: true, filePath, variantEntry: newEntry as unknown as VariantEntry };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract data-testid values from generated source */
function extractTestIds(source: string): string[] {
  const regex = /data-testid="([^"]+)"/g;
  const ids: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(source)) !== null) {
    ids.push(match[1]);
  }
  return ids.length > 0 ? ids : ["component-root"];
}

/** Extract color tokens referenced in the source */
function extractColorTokens(source: string): string[] {
  const regex = /--color-([\w-]+)/g;
  const tokens = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = regex.exec(source)) !== null) {
    tokens.add(`--color-${match[1]}`);
  }
  return [...tokens];
}

/** Build a minimal GenerationContext for validation */
function buildMinimalContext(
  feature: LoadedFeature,
  variant: VariantEntry,
  _source: string,
): GenerationContext {
  return {
    feature,
    variant,
    variantSource: "",
    serverFiles: [],
    colorTokens: [],
  };
}

/** Append a variant entry to variant.json (or create it) */
async function updateVariantJson(
  variantsDir: string,
  entry: VariantEntry,
): Promise<void> {
  const jsonPath = join(variantsDir, "variant.json");
  let existing: VariantEntry[] = [];

  try {
    const raw = await readFile(jsonPath, "utf-8");
    existing = JSON.parse(raw) as VariantEntry[];
  } catch {
    // File doesn't exist yet — start fresh
  }

  // Replace if same id exists, otherwise append
  const idx = existing.findIndex((v) => v.id === entry.id);
  if (idx >= 0) {
    existing[idx] = entry;
  } else {
    existing.push(entry);
  }

  await writeFile(jsonPath, JSON.stringify(existing, null, 2) + "\n", "utf-8");
}

/** Append a skin entry to skin.json (or create it) */
async function updateSkinJson(
  skinsDir: string,
  entry: SkinEntry,
): Promise<void> {
  const jsonPath = join(skinsDir, "skin.json");
  let existing: SkinEntry[] = [];

  try {
    const raw = await readFile(jsonPath, "utf-8");
    existing = JSON.parse(raw) as SkinEntry[];
  } catch {
    // File doesn't exist yet — start fresh
  }

  const idx = existing.findIndex((s) => s.id === entry.id);
  if (idx >= 0) {
    existing[idx] = entry;
  } else {
    existing.push(entry);
  }

  await writeFile(jsonPath, JSON.stringify(existing, null, 2) + "\n", "utf-8");
}
