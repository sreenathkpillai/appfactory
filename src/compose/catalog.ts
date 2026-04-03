import { readdir, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { featureManifestSchema, type FeatureManifest } from "./schema.js";
import { variantFileSchema, type VariantFile } from "./variant-schema.js";
import { skinFileSchema, type SkinFile } from "./skin-schema.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_FEATURES_DIR = join(__dirname, "../../features");

export interface LoadedFeature {
  manifest: FeatureManifest;
  variants: VariantFile | undefined;
  skins: SkinFile | undefined;
  dir: string;
}

export interface FeatureCatalog {
  features: LoadedFeature[];
  byId: Map<string, LoadedFeature>;
}

/**
 * Load all feature.json manifests from the features directory.
 * Validates each manifest against the Zod schema.
 */
export async function loadCatalog(
  featuresDir: string = DEFAULT_FEATURES_DIR
): Promise<FeatureCatalog> {
  const entries = await readdir(featuresDir, { withFileTypes: true });
  const dirs = entries.filter((e: { isDirectory(): boolean }) => e.isDirectory());

  const features: LoadedFeature[] = [];
  const errors: string[] = [];

  for (const dir of dirs) {
    const featureDir = join(featuresDir, dir.name);
    const manifestPath = join(featureDir, "feature.json");
    let raw: string;

    try {
      raw = await readFile(manifestPath, "utf-8");
    } catch {
      // Skip directories without feature.json
      continue;
    }

    try {
      const parsed = JSON.parse(raw);
      const manifest = featureManifestSchema.parse(parsed);

      // Verify id matches directory name
      if (manifest.id !== dir.name) {
        errors.push(
          `Feature "${manifest.id}" is in directory "${dir.name}" — id must match directory name`
        );
        continue;
      }

      // Load variants if declared
      let variants: VariantFile | undefined;
      if (manifest.hasVariants) {
        const variantPath = join(featureDir, "variants", "variant.json");
        try {
          const variantRaw = await readFile(variantPath, "utf-8");
          variants = variantFileSchema.parse(JSON.parse(variantRaw));
        } catch (err) {
          errors.push(
            `Feature "${manifest.id}" declares hasVariants but failed to load variants/variant.json: ${err instanceof Error ? err.message : String(err)}`
          );
          continue;
        }
      }

      // Load skins if declared
      let skins: SkinFile | undefined;
      if (manifest.hasSkins) {
        const skinPath = join(featureDir, "skins", "skin.json");
        try {
          const skinRaw = await readFile(skinPath, "utf-8");
          skins = skinFileSchema.parse(JSON.parse(skinRaw));
        } catch (err) {
          errors.push(
            `Feature "${manifest.id}" declares hasSkins but failed to load skins/skin.json: ${err instanceof Error ? err.message : String(err)}`
          );
          continue;
        }
      }

      features.push({ manifest, variants, skins, dir: featureDir });
    } catch (err) {
      errors.push(
        `Failed to parse ${manifestPath}: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Feature catalog errors:\n${errors.map((e) => `  - ${e}`).join("\n")}`
    );
  }

  const byId = new Map(features.map((f) => [f.manifest.id, f]));

  // Validate dependency references
  for (const feature of features) {
    const { id, requires, enhances, conflicts } = feature.manifest;
    for (const depId of requires) {
      if (!byId.has(depId)) {
        throw new Error(
          `Feature "${id}" requires "${depId}", which does not exist in the catalog`
        );
      }
    }
    for (const enhId of enhances) {
      if (!byId.has(enhId)) {
        throw new Error(
          `Feature "${id}" enhances "${enhId}", which does not exist in the catalog`
        );
      }
    }
    for (const conflictId of conflicts) {
      if (!byId.has(conflictId)) {
        throw new Error(
          `Feature "${id}" conflicts with "${conflictId}", which does not exist in the catalog`
        );
      }
    }
  }

  return { features, byId };
}

/**
 * Serialize the catalog into a prompt-friendly format for AI consumption.
 * Similar to how MCP servers list available tools.
 */
export function catalogToPrompt(catalog: FeatureCatalog): string {
  const lines: string[] = [
    "# Available Features",
    "",
    `${catalog.features.length} features available for composition:`,
    "",
  ];

  for (const { manifest: f, variants, skins } of catalog.features) {
    lines.push(`## ${f.name} (\`${f.id}\`)`);
    lines.push(`**Category:** ${f.category}`);
    lines.push(`**Description:** ${f.description}`);

    if (f.useCases.length > 0) {
      lines.push("**Use cases:**");
      for (const uc of f.useCases) {
        lines.push(`  - ${uc}`);
      }
    }

    if (f.requires.length > 0) {
      lines.push(`**Requires:** ${f.requires.join(", ")}`);
    }

    if (f.conflicts.length > 0) {
      lines.push(`**Conflicts with:** ${f.conflicts.join(", ")}`);
    }

    if (f.multi) {
      lines.push("**Multi-instance:** yes (can be included multiple times with different parameters)");
    }

    const paramEntries = Object.entries(f.parameters);
    if (paramEntries.length > 0) {
      lines.push("**Parameters:**");
      for (const [name, param] of paramEntries) {
        const req = param.required ? " (required)" : "";
        const def = param.default !== undefined ? ` [default: ${param.default}]` : "";
        lines.push(`  - \`${name}\` (${param.type}${req}${def}): ${param.description}`);
      }
    }

    if (variants && variants.length > 0) {
      lines.push(`**Variants:** ${variants.length} available`);
      for (const v of variants) {
        lines.push(`  - \`${v.id}\` (${v.complexity}): ${v.description}`);
        lines.push(`    _When to use:_ ${v.whenToUse}`);
        if (v.capabilities.length > 0) {
          lines.push(`    _Capabilities:_ ${v.capabilities.join(", ")}`);
        }
      }
    }

    if (skins && skins.length > 0) {
      lines.push(`**Skins:** ${skins.length} available`);
      for (const s of skins) {
        lines.push(`  - \`${s.id}\` (${s.style}, ${s.mood}): ${s.description}`);
        if (s.bestFor.length > 0) {
          lines.push(`    _Best for:_ ${s.bestFor.join(", ")}`);
        }
        lines.push(`    _Compatible with:_ ${s.compatibleWith.join(", ")}`);
      }
    }

    lines.push("");
  }

  return lines.join("\n");
}
